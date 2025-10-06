use std::collections::HashMap;
use std::sync::Arc;
use std::time::Duration;

use futures_util::future::join_all;
use tokio::sync::RwLock;
use tokio::time::sleep;

use warp::ws::Message as WarpMessage;

use crate::message::ResponseMessage;
use crate::polygon::PolygonAPI;
use crate::types::Channel;
use crate::{Subscription, Users};
use shared::TimeSeriesData;

pub struct BackupPricesJob {
    users: Arc<RwLock<Users>>,
    polygon: PolygonAPI,
    prices: HashMap<String, Option<TimeSeriesData>>,
}

impl BackupPricesJob {
    pub fn new(users: Arc<RwLock<Users>>, auth_token: String) -> Arc<RwLock<Self>> {
        let client = Arc::new(RwLock::new(BackupPricesJob {
            users,
            polygon: PolygonAPI::new(auth_token.clone()),
            prices: HashMap::new(),
        }));
        tokio::spawn(Self::spawn(client.clone()));
        client
    }

    async fn fetch_save_and_publish_prices(
        client: Arc<RwLock<Self>>,
        symbols: &Vec<String>,
        delay: Duration,
    ) {
        sleep(delay).await;

        let snapshots = client.read().await.polygon.fetch_snapshots(symbols).await;

        if let Some(snapshots) = snapshots {
            for snapshot in snapshots {
                let symbol = snapshot.ticker;
                let is_index = symbol.starts_with("I:");
                let (price, last_updated) = match is_index {
                    true => (snapshot.value, snapshot.last_updated),
                    false => snapshot
                        .session
                        .and_then(|s| Some((s.price, s.last_updated)))
                        .unwrap_or((None, None)),
                };

                if price.is_none() || last_updated.is_none() {
                    return;
                }

                let price = price.unwrap();
                let last_updated = last_updated.unwrap();

                let prev_data = client.read().await.get_price(&symbol);

                if let Some(prev_data) = prev_data {
                    if prev_data.c == price {
                        continue;
                    }
                }

                let subscription = Subscription(Channel::StockBars, symbol.clone());
                let txes = client
                    .read()
                    .await
                    .users
                    .read()
                    .await
                    .get_users_by_subscription(&subscription);

                match txes {
                    Some(txes) => {
                        let event = symbol.strip_prefix("I:").unwrap_or(&symbol).to_string();

                        let data = TimeSeriesData {
                            sym: symbol.clone(),
                            t: last_updated / 1_000_000,
                            c: price,
                            o: price,
                            h: price,
                            l: price,
                            v: None,
                        };

                        let message = WarpMessage::text(
                            serde_json::to_string(&ResponseMessage::EventMessage {
                                ch: Channel::StockBars,
                                ev: event,
                                res: data.clone(),
                            })
                            .unwrap(),
                        );

                        for tx in txes {
                            tx.send(message.clone()).unwrap();
                        }

                        client
                            .write()
                            .await
                            .prices
                            .insert(symbol.clone(), Some(data));
                    }

                    None => {
                        info!("no workers subscribed to {}, unsubscribing", symbol);
                        client.write().await.unsubscribe(&subscription);
                    }
                }
            }
        }
    }

    async fn spawn(client: Arc<RwLock<Self>>) {
        loop {
            let symbols = client.read().await.prices.clone();

            if symbols.is_empty() {
                sleep(Duration::from_secs(5)).await;
                continue;
            }

            // Polygon has a limit of 250 symbols per snapshot
            let symbol_chunks: Vec<Vec<String>> = symbols
                .iter()
                .map(|(symbol, _)| symbol.clone())
                .collect::<Vec<String>>()
                .chunks(250)
                .map(|chunk| chunk.to_vec())
                .collect();

            let mut tasks = vec![];

            for (i, chunk) in symbol_chunks.iter().enumerate() {
                let delay = Duration::from_millis(
                    ((symbols.len() - i) as u64) * 1000 / symbol_chunks.len() as u64,
                );
                tasks.push(Self::fetch_save_and_publish_prices(
                    client.clone(),
                    chunk,
                    delay,
                ));
            }

            join_all(tasks).await;
        }
    }

    pub fn subscribe(&mut self, subscription: &Subscription) {
        let symbol = subscription.1.clone();
        self.prices.entry(symbol).or_insert(None);
    }

    pub fn unsubscribe(&mut self, subscription: &Subscription) {
        let symbol = &subscription.1;
        self.prices.remove(symbol);
    }

    pub fn get_price(&self, symbol: &String) -> Option<TimeSeriesData> {
        self.prices.get(symbol).cloned().flatten()
    }
}
