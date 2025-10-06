use std::collections::{BTreeSet, HashMap};
use std::time::Duration;
use std::{collections::HashSet, sync::Arc};

use futures_util::stream::{SplitSink, SplitStream};
use futures_util::{SinkExt, StreamExt};
use shared::market_time::nyse_market::NYSEMarket;
use shared::{Cluster, TimeSeriesData};
use tokio::net::TcpStream;
use tokio::sync::RwLock;
use tokio::time::{interval, sleep};
use tokio_tungstenite::tungstenite::Error;
use tokio_tungstenite::{
    connect_async,
    tungstenite::{client::IntoClientRequest, Message},
    MaybeTlsStream, WebSocketStream,
};

use warp::ws::Message as WarpMessage;

use crate::polygon_types::PolygonMessage;
use crate::Subscriptions;

const POLYGON_WS_URL: &str = "wss://business.polygon.io";

pub struct PolygonClient {
    write: Option<SplitSink<WebSocketStream<MaybeTlsStream<TcpStream>>, Message>>,
    subscribed_tickers: HashSet<String>,
    pending_tickers: BTreeSet<String>,
    subscriptions: Subscriptions,
    cluster: Cluster,
    candle_map: HashMap<String, TimeSeriesData>,
}

impl PolygonClient {
    pub async fn new(
        auth_key: String,
        subscriptions: Subscriptions,
        cluster: String,
    ) -> Arc<RwLock<Self>> {
        let client = Arc::new(RwLock::new(PolygonClient {
            write: None,
            subscribed_tickers: HashSet::new(),
            pending_tickers: BTreeSet::new(),
            subscriptions,
            cluster: cluster.into(),
            candle_map: HashMap::new(),
        }));
        tokio::spawn(Self::lifecycle(client.clone(), auth_key));
        client
    }

    async fn lifecycle(client: Arc<RwLock<Self>>, auth_key: String) {
        loop {
            let result = client.write().await.connect().await;
            match result {
                Ok(read) => {
                    info!("Connected to distributor");
                    client.write().await.authenticate(auth_key.clone()).await;
                    Self::listen(client.clone(), read).await.ok();

                    error!("disconnected from polygon, retrying in 5...");
                    sleep(Duration::from_secs(5)).await;
                }
                Err(e) => {
                    error!("{e} Failed to reconnect to polygon, retrying in 5...");
                    sleep(Duration::from_secs(5)).await;
                }
            }
        }
    }

    async fn connect(
        &mut self,
    ) -> Result<SplitStream<WebSocketStream<MaybeTlsStream<TcpStream>>>, Error> {
        let polygon_url = format!("{}/{}", POLYGON_WS_URL, self.cluster.to_string())
            .into_client_request()
            .unwrap();
        let (stream, _) = connect_async(polygon_url).await?;
        let (write, read) = stream.split();
        self.write = Some(write);
        Ok(read)
    }

    async fn send(&mut self, message: String) -> Result<(), Error> {
        self.write
            .as_mut()
            .unwrap()
            .send(Message::Text(message.into()))
            .await
    }

    async fn authenticate(&mut self, auth_key: String) {
        let auth_message = format!(r#"{{"action": "auth", "params": "{}"}}"#, auth_key);
        self.send(auth_message).await.unwrap();
        info!("Polygon -> Sending auth message");
    }

    pub async fn subscribe(&mut self, ticker: String) {
        if self.subscribed_tickers.contains(&ticker) {
            return;
        }
        let new_sub = self.pending_tickers.insert(ticker.clone());
        if !new_sub {
            return;
        }
        let fmv_subscribe_message =
            format!(r#"{{"action": "subscribe", "params": "FMV.{}"}}"#, ticker);
        let am_subscribe_message =
            format!(r#"{{"action": "subscribe", "params": "AM.{}"}}"#, ticker);
        self.send(fmv_subscribe_message).await.unwrap();
        self.send(am_subscribe_message).await.unwrap();

        info!("Polygon -> Sending subscribe to {ticker}");
    }

    pub async fn unsubscribe(&mut self, ticker: String) {
        let pending_sub_exists = self.pending_tickers.remove(&ticker);
        let sub_exists = self.subscribed_tickers.remove(&ticker);
        if !sub_exists && !pending_sub_exists {
            return;
        }
        let fmv_unsubscribe_message =
            format!(r#"{{"action": "unsubscribe", "params": "FMV.{}"}}"#, ticker);
        let am_unsubscribe_message =
            format!(r#"{{"action": "unsubscribe", "params": "AM.{}"}}"#, ticker);
        self.send(fmv_unsubscribe_message).await.unwrap();
        self.send(am_unsubscribe_message).await.unwrap();

        self.candle_map.remove(&ticker);

        info!("Polygon -> Sending unsubcribe from {ticker}");
    }

    async fn remove_next_pending_subscription(&mut self) {
        self.pending_tickers.pop_first();
    }

    async fn listen(
        client: Arc<RwLock<Self>>,
        mut read: SplitStream<WebSocketStream<MaybeTlsStream<TcpStream>>>,
    ) -> Result<(), Error> {
        info!("creating interval");
        let mut interval = interval(Duration::from_secs(5));
        interval.reset();

        let mut subscribed_first_ticker = false;

        let subbed_tickers: Vec<String> = client.write().await.subscribed_tickers.drain().collect();
        client.write().await.pending_tickers.extend(subbed_tickers);

        loop {
            tokio::select! {
                Some(message) = read.next() => {
                    let message = message?.into_text().unwrap().to_string();
                    if message == "" {
                        continue;
                    }
                    match serde_json::from_str::<Vec<PolygonMessage>>(&message) {
                        Ok(messages) => {
                            for message in messages {
                                match message {
                                    PolygonMessage::StatusMessage { status, message } => {
                                        info!("Polygon -> status: {status}, message: {message}");

                                        match status.as_str() {
                                            "auth_success" => {
                                                let tickers = client.read().await.pending_tickers.clone();
                                                info!("resubscribing to current tickers ({})", tickers.len());
                                                for ticker in tickers {
                                                    let subscribe_message = format!(r#"{{"action": "subscribe", "params": "A.{}"}}"#, ticker);
                                                    client.write().await.send(subscribe_message).await.unwrap();
                                                }
                                            }
                                            "success" => {
                                                if !subscribed_first_ticker {
                                                    subscribed_first_ticker = true;
                                                    interval.reset();
                                                }

                                                let parts: Vec<&str> = message.split(" ").collect();

                                                if parts.len() != 3 {
                                                    error!("invalid success message: {message}");
                                                    continue;
                                                }

                                                if parts[0] != "subscribed" {
                                                    continue;
                                                }

                                                let symbol = parts[2].split('.').collect::<Vec<&str>>()[1];
                                                let existed = client.write().await.pending_tickers.remove(symbol);
                                                if existed {
                                                    client.write().await.subscribed_tickers.insert(symbol.to_string());
                                                }

                                            }
                                            "error" => {
                                                match message.as_str() {
                                                    "not authorized" => {
                                                        client.write().await.remove_next_pending_subscription().await;
                                                    }
                                                    _ => {}
                                                }
                                            }
                                            _ => {}
                                        }

                                    }
                                    PolygonMessage::AggregateData {
                                        sym,
                                        v,
                                        o,
                                        c,
                                        h,
                                        l,
                                        s,
                                    } => {
                                        interval.reset();

                                        let workers = {
                                            let client = client.read().await;
                                            let workers = client.subscriptions.read().await;
                                            workers.get(&sym).cloned()
                                        };

                                        match workers {
                                            Some(workers) => {
                                                let message = WarpMessage::text(
                                                    serde_json::to_string(&TimeSeriesData {
                                                        sym,
                                                        t: s,
                                                        o,
                                                        h,
                                                        l,
                                                        c,
                                                        v,
                                                    })
                                                    .unwrap(),
                                                );

                                                for tx in workers {
                                                    tx.send(message.clone()).unwrap();
                                                }
                                            }
                                            None => {
                                                info!(
                                                    "no workers subscribed to this event. unsubscribing.."
                                                );
                                                client.write().await.unsubscribe(sym).await;
                                            }
                                        }
                                    }
                                    PolygonMessage::FairMarketValueData {
                                        sym,
                                        t,
                                        fmv,
                                    } => {
                                         interval.reset();

                                        let candle = client.read().await.candle_map.get(&sym).cloned();

                                        match candle {
                                            Some(mut candle) => {
                                                if candle.c == fmv {
                                                    // no change
                                                    continue;
                                                }

                                                if (t/1_000_000 - candle.t) as f64 > 0.5 {
                                                    let workers = {
                                                        let client = client.read().await;
                                                        let workers = client.subscriptions.read().await;
                                                        workers.get(&sym).cloned()
                                                    };

                                                    match workers {
                                                        Some(workers) => {
                                                            let message = WarpMessage::text(
                                                                serde_json::to_string(&candle).unwrap(),
                                                            );

                                                            for tx in workers {
                                                                tx.send(message.clone()).unwrap();
                                                            }

                                                            client.write().await.candle_map.insert(sym.clone(), TimeSeriesData {
                                                                sym: sym,
                                                                t: t / 1_000_000,
                                                                o: fmv,
                                                                h: fmv,
                                                                l: fmv,
                                                                c: fmv,
                                                                v: None,
                                                            });
                                                        }

                                                        None => {
                                                            info!(
                                                                "no workers subscribed to this event. unsubscribing.."
                                                            );
                                                            client.write().await.unsubscribe(sym).await;
                                                        }
                                                    }

                                                } else {
                                                    candle.h = fmv.max(candle.h);
                                                    candle.l = fmv.min(candle.l);
                                                    candle.c = fmv;
                                                    client.write().await.candle_map.insert(sym, candle);
                                                }

                                            }
                                            None => {
                                                // create a new candle
                                                let candle = TimeSeriesData {
                                                    sym: sym.clone(),
                                                    t: t / 1_000_000,
                                                    o: fmv,
                                                    h: fmv,
                                                    l: fmv,
                                                    c: fmv,
                                                    v: None,
                                                };
                                                client.write().await.candle_map.insert(sym, candle);
                                            }
                                        }
                                    },
                                }
                            }
                        }
                        Err(e) => {
                            error!("error deserialzing worker message {e}, raw message: {message}");
                        }
                    }
                }
                _ = interval.tick() => {
                    let num_subs = client.read().await.subscribed_tickers.len();
                    if num_subs == 0 {
                        info!("nothing received in 5 seconds but no subs. ignoring..");
                        continue;
                    }
                    if !NYSEMarket::is_trading() {
                        info!("nothing received in 5 seconds but not trading. ignoring..");
                        continue;
                    }
                    info!("nothing received in 5 seconds. reconnecting..");
                    break;
                }
            }
        }
        Ok(())
    }
}
