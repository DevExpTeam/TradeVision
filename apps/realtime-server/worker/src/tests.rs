#![cfg(test)]

use dotenvy::dotenv;
use futures_util::SinkExt;
use std::{sync::Arc, time::Duration};
use tokio::{sync::RwLock, time::sleep};
use warp::{filters::ws::Message, test::WsClient};

use crate::{
    auth::AuthGuard,
    data::DataService,
    distributor_ws::DistributorClient,
    get_filters, get_routes,
    message::{self, MessageType, ResponseMessage, StatusMessage},
    polygon::models::PolygonAggsResult,
    types::{Channel, FetchChannel, Status, Subscription},
    users::Users,
};

async fn setup() -> WsClient {
    dotenv().ok();
    let (users, stocks, indices, auth, data) = get_filters().await;
    setup_with_filters(users, stocks, indices, auth, data).await
}

async fn setup_with_filters(
    users: Arc<RwLock<Users>>,
    stocks: Arc<RwLock<DistributorClient>>,
    indices: Arc<RwLock<DistributorClient>>,
    auth: Arc<RwLock<AuthGuard>>,
    data: Arc<RwLock<DataService>>,
) -> WsClient {
    // pretty_env_logger::try_init().ok();

    warp::test::ws()
        .path("/ws")
        .handshake(get_routes(users, stocks, indices, auth, data).await)
        .await
        .expect("handshake")
}

async fn cleanup(client: &mut WsClient) {
    client.close().await.unwrap();
}

fn json_stringify<T>(obj: &T) -> Message
where
    T: serde::Serialize,
{
    Message::text(serde_json::to_string(obj).unwrap())
}

fn json_parse<T>(string: &str) -> T
where
    T: serde::de::DeserializeOwned,
{
    serde_json::from_str::<T>(string).expect("json parse")
}

async fn get_response(client: &mut WsClient) -> String {
    loop {
        let response = client.recv().await.expect("response");
        let response = response.to_str().unwrap();
        if response == "" {
            client.send(Message::text("")).await;
            continue;
        }
        return response.into();
    }
}

async fn admin_auth(client: &mut WsClient) {
    // send admin auth
    client
        .send(json_stringify(&message::Message::AuthMessage {
            token: env_var!("ADMIN_AUTH_TOKEN"),
        }))
        .await;

    // check auth was okay
    let response = get_response(client).await;
    let response = serde_json::from_str::<StatusMessage>(&response).expect("no status message");
    assert_eq!(response.t, MessageType::Status);
    assert_eq!(response.status, crate::types::Status::Ok);
    // eprintln!("response: {:?}", response);
    // let response = serde_json::from_str::<StatusMessage>(response.to_str().unwrap())
    //     .expect("no status message");
}

#[tokio::test]
async fn test_auth() {
    let mut client = setup().await;
    admin_auth(&mut client).await;
    cleanup(&mut client).await;
}

#[tokio::test]
async fn test_historical_candles() {
    let mut client = setup().await;
    admin_auth(&mut client).await;

    // fetch historical candles
    client
        .send(json_stringify(&message::Message::FetchMessage {
            ch: FetchChannel::HistoricalStockBars,
            ev: vec!["TSLA".into(), "15m".into()],
        }))
        .await;

    // check it returned more than 500 bars (as this is historical data)
    let response = get_response(&mut client).await;
    let response = json_parse::<message::ResponseMessage<Vec<PolygonAggsResult>>>(&response);
    match response {
        message::ResponseMessage::FetchMessage { ch, ev, res } => {
            assert_eq!(ch, FetchChannel::HistoricalStockBars);
            assert_eq!(ev, vec!["TSLA".to_string(), "15m".to_string()]);
            assert!(res.len() > 500);
        }
        _ => panic!("wrong message type"),
    }
    // assert_eq!(response.ch, FetchChannel::HistoricalStockBars);
    // assert_eq!(response.ev, "TSLA,15m");
    // assert!(response.res.len() > 500);

    cleanup(&mut client).await;
}

#[tokio::test]
async fn test_historical_candles_with_from_arg() {
    let mut client = setup().await;
    admin_auth(&mut client).await;

    let unix = chrono::Utc::now().timestamp();
    let from_time_string = (unix - (60 * 60 * 24 * 4)).to_string();
    client
        .send(json_stringify(&message::Message::FetchMessage {
            ch: FetchChannel::HistoricalStockBars,
            ev: vec!["AMD".into(), "1D".into(), from_time_string.clone()],
        }))
        .await;
    // check it returned less than 5 bars (as we fetch 1 day candles from 4 days ago)
    let response = get_response(&mut client).await;
    let response = json_parse::<message::ResponseMessage<Vec<PolygonAggsResult>>>(&response);
    match response {
        message::ResponseMessage::FetchMessage { ch, ev, res } => {
            assert_eq!(ch, FetchChannel::HistoricalStockBars);
            assert_eq!(
                ev,
                vec!["AMD".to_string(), "1D".to_string(), from_time_string]
            );
            assert!(res.len() < 5);
        }
        _ => panic!("wrong message type"),
    }
    cleanup(&mut client).await;
}

#[tokio::test]
async fn test_invalid_ticker() {
    let mut client = setup().await;

    admin_auth(&mut client).await;

    client
        .send(json_stringify(&message::Message::SubscribeMessage {
            ch: Channel::StockBars,
            ev: "INVALIDTICKER".into(),
        }))
        .await;

    let response = get_response(&mut client).await;
    let response =
        serde_json::from_str::<ResponseMessage<Status>>(&response).expect("no status message");

    match response {
        ResponseMessage::EventMessage { ch, ev, res } => {
            assert_eq!(ch, Channel::StockBars);
            assert_eq!(ev, "INVALIDTICKER");
            assert_eq!(res, Status::Error);
        }
        _ => panic!("wrong message type"),
    }
}

#[tokio::test]
async fn test_sub_unsub() {
    dotenv().ok();
    let (users, stocks, indices, auth, data) = get_filters().await;
    let mut client = setup_with_filters(users.clone(), stocks, indices, auth, data).await;

    admin_auth(&mut client).await;

    let user_ids = users.read().await.get_all_user_ids();

    assert_eq!(user_ids.len(), 1);

    let user_id = user_ids[0];

    client
        .send(json_stringify(&message::Message::SubscribeMessage {
            ch: Channel::StockBars,
            ev: "TSLA".into(),
        }))
        .await;

    // yield to the async runtime to process the message
    sleep(Duration::from_millis(10)).await;
    assert!(users
        .read()
        .await
        .subscription_exists(&Subscription(Channel::StockBars, "TSLA".into())));
    assert_eq!(users.read().await.get_num_subscriptions(user_id), 1);

    // sub to the same ticker again and check that the number of subscriptions is still 1
    client
        .send(json_stringify(&message::Message::SubscribeMessage {
            ch: Channel::StockBars,
            ev: "TSLA".into(),
        }))
        .await;
    sleep(Duration::from_millis(10)).await;
    assert_eq!(users.read().await.get_num_subscriptions(user_id), 1);

    // check we have 2 subs now
    client
        .send(json_stringify(&message::Message::SubscribeMessage {
            ch: Channel::StockBars,
            ev: "AAPL".into(),
        }))
        .await;

    sleep(Duration::from_millis(10)).await;
    assert!(users
        .read()
        .await
        .subscription_exists(&Subscription(Channel::StockBars, "AAPL".into())));
    assert!(users.read().await.get_num_subscriptions(user_id) == 2);

    // try unsub from invalid ticker, check nothing has changed
    client
        .send(json_stringify(&message::Message::UnsubscribeMessage {
            ch: Channel::StockBars,
            ev: "AAPL_INVALID".into(),
        }))
        .await;
    sleep(Duration::from_millis(10)).await;
    assert!(users
        .read()
        .await
        .subscription_exists(&Subscription(Channel::StockBars, "AAPL".into())));
    assert!(users
        .read()
        .await
        .subscription_exists(&Subscription(Channel::StockBars, "TSLA".into())));
    assert_eq!(users.read().await.get_num_subscriptions(user_id), 2);

    // unsub from TSLA, check we only have 1 sub left
    client
        .send(json_stringify(&message::Message::UnsubscribeMessage {
            ch: Channel::StockBars,
            ev: "TSLA".into(),
        }))
        .await;
    sleep(Duration::from_millis(10)).await;
    assert!(!users
        .read()
        .await
        .subscription_exists(&Subscription(Channel::StockBars, "TSLA".into())));
    assert!(users
        .read()
        .await
        .subscription_exists(&Subscription(Channel::StockBars, "AAPL".into())));

    assert_eq!(users.read().await.get_num_subscriptions(user_id), 1);

    // unsub from AAPL, check we have no subs
    client
        .send(json_stringify(&message::Message::UnsubscribeMessage {
            ch: Channel::StockBars,
            ev: "AAPL".into(),
        }))
        .await;
    sleep(Duration::from_millis(10)).await;
    assert!(!users
        .read()
        .await
        .subscription_exists(&Subscription(Channel::StockBars, "AAPL".into())));
    assert!(!users
        .read()
        .await
        .subscription_exists(&Subscription(Channel::StockBars, "TSLA".into())));
    assert_eq!(users.read().await.get_num_subscriptions(user_id), 0);

    cleanup(&mut client).await;
}

#[tokio::test]
async fn test_vix() {
    let mut client = setup().await;

    admin_auth(&mut client).await;

    client
        .send(json_stringify(&message::Message::FetchMessage {
            ch: FetchChannel::HistoricalStockBars,
            ev: vec!["VIX".into(), "1D".into()],
        }))
        .await;

    let response = get_response(&mut client).await;
    let response = serde_json::from_str::<ResponseMessage<Vec<PolygonAggsResult>>>(&response)
        .expect("no status message");

    match response {
        ResponseMessage::FetchMessage { ch, ev, res } => {
            assert_eq!(ch, FetchChannel::HistoricalStockBars);
            assert_eq!(ev, vec!["VIX".to_string(), "1D".to_string()]);
            assert!(res.len() > 100);
        }
        _ => panic!("wrong message type"),
    }
}
