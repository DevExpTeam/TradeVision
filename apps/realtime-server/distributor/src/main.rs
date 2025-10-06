extern crate pretty_env_logger;
#[macro_use]
extern crate log;

use dotenvy::dotenv;
use futures_util::{SinkExt, StreamExt, TryFutureExt};
use polygon::PolygonClient;
use std::collections::{HashMap, HashSet};
use std::sync::{
    atomic::{AtomicUsize, Ordering},
    Arc,
};
use tokio::sync::mpsc::UnboundedSender;
use tokio::sync::{mpsc, RwLock};
use tokio_stream::wrappers::UnboundedReceiverStream;
use warp::ws::{Message, WebSocket};
use warp::Filter;

#[macro_use]
extern crate shared;

mod polygon;
mod polygon_types;
mod test;

static NEXT_USER_ID: AtomicUsize = AtomicUsize::new(1);

#[derive(Debug)]
struct Worker {
    pub tx: UnboundedSender<Message>,
    pub subscribed_tickers: HashSet<String>,
}
impl Worker {
    pub fn new(tx: UnboundedSender<Message>) -> Self {
        Worker {
            tx,
            subscribed_tickers: HashSet::new(),
        }
    }
}

type Workers = Arc<RwLock<HashMap<usize, Worker>>>;
type Subscriptions = Arc<RwLock<HashMap<String, Vec<UnboundedSender<Message>>>>>;

#[tokio::main]
async fn main() {
    dotenv().ok();
    pretty_env_logger::init();

    let polygon_api_token = env_var!("POLYGON_API_TOKEN");
    let cluster = env_var!("CLUSTER");

    let websocket_route = get_routes(polygon_api_token, cluster.clone()).await;

    let port = match env_var!("ENV").as_str() {
        "prod" => env_var!("PORT"),
        "dev" => match cluster.as_str() {
            "stocks" => env_var!("STOCKS_DISTRIBUTOR_PORT_LOCAL"),
            "indices" => env_var!("INDICES_DISTRIBUTOR_PORT_LOCAL"),
            _ => panic!("env: CLUSTER must be either stocks or indices"),
        },
        _ => panic!("env: ENV must be either prod or dev."),
    }
    .parse::<u16>()
    .expect("env: port must be a valid number.");

    warp::serve(websocket_route).run(([0, 0, 0, 0], port)).await;
}

async fn get_routes(
    polygon_api_token: String,
    cluster: String,
) -> impl Filter<Extract = impl warp::Reply, Error = warp::Rejection> + Clone {
    let workers = Workers::default();
    let subscriptions = Subscriptions::default();
    let client = PolygonClient::new(polygon_api_token, subscriptions.clone(), cluster).await;

    let users = warp::any().map(move || workers.clone());
    let subscriptions = warp::any().map(move || subscriptions.clone());
    let client = warp::any().map(move || client.clone());

    warp::path("ws")
        .and(warp::ws())
        .and(users)
        .and(subscriptions)
        .and(client)
        .map(|ws: warp::ws::Ws, workers, subscriptions, client| {
            ws.on_upgrade(move |socket| worker_connected(socket, workers, subscriptions, client))
        })
}

async fn worker_connected(
    ws: WebSocket,
    workers: Workers,
    subscriptions: Subscriptions,
    client: Arc<RwLock<PolygonClient>>,
) {
    // Use a counter to assign a new unique ID for this user.
    let my_id = NEXT_USER_ID.fetch_add(1, Ordering::Relaxed);

    info!("worker connected ({my_id})");

    let (mut worker_ws_tx, mut worker_ws_rx) = ws.split();

    // Use an unbounded channel to handle buffering and flushing of messages
    // to the websocket...
    let (tx, rx) = mpsc::unbounded_channel();
    let mut rx = UnboundedReceiverStream::new(rx);

    let response =
        tokio::time::timeout(tokio::time::Duration::from_secs(5), worker_ws_rx.next()).await;

    match response {
        Ok(Some(Ok(token))) => {
            let token = token.to_str().unwrap();
            if token != env_var!("DISTRIBUTOR_API_TOKEN") {
                warn!("worker failed to authenticate ({my_id})");
                return;
            }
            info!("worker authenticated ({my_id})");
        }
        _ => {
            warn!("worker failed to authenticate ({my_id})");
            return;
        }
    }

    tokio::task::spawn(async move {
        while let Some(message) = rx.next().await {
            worker_ws_tx
                .send(message)
                .unwrap_or_else(|e| warn!("websocket worker send error '{e}' ({my_id})"))
                .await;
        }
    });

    workers.write().await.insert(my_id, Worker::new(tx.clone()));

    while let Some(result) = worker_ws_rx.next().await {
        let msg = match result {
            Ok(msg) => msg,
            Err(e) => {
                warn!("websocket worker recieve error '({e})' ({my_id})");
                break;
            }
        };

        if msg.is_close() {
            break;
        }

        let msg = msg.to_str().unwrap();
        match msg.chars().next().unwrap() {
            '+' => {
                let ticker: String = msg.chars().skip(1).collect();
                if subscriptions
                    .read()
                    .await
                    .get(&ticker)
                    .is_none_or(|s| s.len() == 0)
                {
                    client.write().await.subscribe(ticker.clone()).await;
                }

                subscriptions
                    .write()
                    .await
                    .entry(ticker.clone())
                    .and_modify(|subs| subs.push(tx.clone()))
                    .or_insert(vec![tx.clone()]);

                // write to the user map (for keeping track of what the user is subbed to)
                workers.write().await.entry(my_id).and_modify(|u| {
                    u.subscribed_tickers.insert(ticker.clone());
                });

                info!("worker subbed to {ticker} ({my_id})");
            }
            '-' => {
                let ticker: String = msg.chars().skip(1).collect();

                if let Some(subs) = subscriptions.write().await.get_mut(&ticker) {
                    subs.retain(|s| !s.same_channel(&tx));
                }

                workers.write().await.entry(my_id).and_modify(|u| {
                    u.subscribed_tickers.remove(&ticker);
                });

                if subscriptions
                    .read()
                    .await
                    .get(&ticker)
                    .is_none_or(|s| s.len() == 0)
                {
                    client.write().await.unsubscribe(ticker.clone()).await;
                }

                info!("worker unsubscribed from {ticker} ({my_id})");
            }
            _ => {}
        }
    }
    warn!("worker disconnected ({my_id})");
    worker_disconnected(my_id, &workers, &subscriptions).await;
}

async fn worker_disconnected(user_id: usize, workers: &Workers, subscriptions: &Subscriptions) {
    let tx = workers.read().await.get(&user_id).unwrap().tx.clone();
    let user_subscriptions = workers
        .read()
        .await
        .get(&user_id)
        .unwrap()
        .subscribed_tickers
        .clone();

    workers.write().await.remove(&user_id);

    subscriptions.write().await.retain(|sub, subs| {
        if user_subscriptions.contains(sub) {
            subs.retain(|s| !s.same_channel(&tx));
        }
        !subs.is_empty()
    });
}
