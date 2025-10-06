#![cfg(test)]

use std::time::Duration;

use dotenvy::dotenv;
use shared::TimeSeriesData;
use tokio::time::{sleep, timeout};
use warp::filters::ws::Message;

use crate::get_routes;

#[tokio::test]
async fn test_ws() {
    dotenv().ok();
    // pretty_env_logger::init();
    let polygon_api_token = env_var!("POLYGON_API_TOKEN");

    let mut stocks = warp::test::ws()
        .path("/ws")
        .handshake(get_routes(polygon_api_token, "stocks".into()).await)
        .await
        .expect("handshake");

    // TODO you shouldn't need this sleep here
    sleep(Duration::from_secs(2)).await;

    stocks.send(Message::text("+AAPL")).await;

    let response = stocks.recv().await.expect("response");

    serde_json::from_str::<TimeSeriesData>(response.to_str().expect("not string"))
        .expect("tick by tick data");

    stocks.send(Message::text("-AAPL")).await;

    // wait for 5 secs, check that we are indeed unsubscribed
    timeout(Duration::from_secs(5), async move { stocks.recv().await })
        .await
        .expect_err("timeout");

    // let response = stocks.recv().await
}
