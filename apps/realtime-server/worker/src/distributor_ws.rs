use std::time::Duration;
use std::{collections::HashSet, sync::Arc};

use chrono::Timelike;
use futures_util::stream::{SplitSink, SplitStream};
use futures_util::{SinkExt, StreamExt};

use shared::market_time::market_time::MarketTime;
use shared::market_time::nyse_market::NYSEMarket;
use tokio::net::TcpStream;
use tokio::sync::RwLock;
use tokio::time::sleep;
use tokio_tungstenite::tungstenite::client::IntoClientRequest;
use tokio_tungstenite::tungstenite::Error;
use tokio_tungstenite::{connect_async, tungstenite::Message, MaybeTlsStream, WebSocketStream};

use warp::ws::Message as WarpMessage;

use crate::backup_prices::BackupPricesJob;
use crate::message::ResponseMessage;
use crate::types::Channel;
use crate::{Subscription, Users};
use shared::{TimeSeriesData, WSListen};

pub struct DistributorClient {
    write: Option<SplitSink<WebSocketStream<MaybeTlsStream<TcpStream>>, Message>>,
    subscribed_tickers: HashSet<String>,
    users: Arc<RwLock<Users>>,
    pub run_on_backup: bool,
    backup_prices: Arc<RwLock<BackupPricesJob>>,
}

impl DistributorClient {
    pub async fn new(
        users: Arc<RwLock<Users>>,
        url: String,
        auth_token: String,
        backup_prices: Arc<RwLock<BackupPricesJob>>,
        run_on_backup: bool,
    ) -> Arc<RwLock<Self>> {
        let client = Arc::new(RwLock::new(DistributorClient {
            write: None,
            subscribed_tickers: HashSet::new(),
            users,
            run_on_backup,
            backup_prices,
        }));

        tokio::spawn(Self::lifecycle(client.clone(), url, auth_token));
        client
    }

    async fn lifecycle(client: Arc<RwLock<Self>>, url: String, auth_token: String) {
        loop {
            if client.read().await.run_on_backup {
                return;
            }

            let mut nyc_time = MarketTime::nyc_now();

            if !NYSEMarket::is_open_day(nyc_time) {
                let seconds_till_next_trading_day =
                    NYSEMarket::seconds_till_next_trading_day(nyc_time);

                let hours = seconds_till_next_trading_day as f64 / 3600.;
                let whole_hours = hours.floor();
                info!(
                    "not trading today, will connect in: {} hours, {} minutes",
                    whole_hours,
                    ((hours - whole_hours) * 60.) as u64
                );

                client.write().await.run_on_backup = true;
                sleep(Duration::from_secs(seconds_till_next_trading_day)).await;
                client.write().await.run_on_backup = false;

                nyc_time = MarketTime::nyc_now();
            }

            // check if below 7AM
            if NYSEMarket::is_open_day(nyc_time) && nyc_time.hour() < 7 {
                let seconds_till_7am = MarketTime::seconds_till_7am(nyc_time);

                let hours = seconds_till_7am as f64 / 3600.;
                let whole_hours = hours.floor();
                info!(
                    "time is before 7AM EST, will connect in: {} hours, {} minutes",
                    whole_hours,
                    ((hours - whole_hours) * 60.) as u64
                );

                client.write().await.run_on_backup = true;
                sleep(Duration::from_secs(seconds_till_7am as u64)).await;
                client.write().await.run_on_backup = false;
            }
            let result = client.write().await.connect(url.clone()).await;
            match result {
                Ok(read) => {
                    info!("Connected to distributor");

                    client.write().await.send(auth_token.clone()).await.unwrap();

                    // if this is a reconnect, we need to resub to all prev tickers
                    let tickers = client.read().await.subscribed_tickers.clone();
                    // and clear them so they are sent to the distributor
                    client.write().await.subscribed_tickers.clear();

                    for ticker in tickers {
                        client
                            .write()
                            .await
                            .subscribe(&Subscription(Channel::StockBars, ticker))
                            .await
                            .unwrap();
                    }

                    info!("finished subbing to new ones");

                    match Self::listen(client.clone(), read).await {
                        Ok(_) => {
                            error!("Websocket listener gracefully closed?");
                            panic!();
                        }
                        Err(e) => {
                            error!("Failed to reconnect to distributor, retrying in 5... '{e}', url: {url}");
                            sleep(Duration::from_secs(5)).await;
                        }
                    };
                    error!("Disconnected from distributor, reconnecting in 5..., url: {url}");
                    sleep(Duration::from_secs(5)).await;
                }
                Err(e) => {
                    error!("{e} Failed to reconnect to distributor, retrying in 5..., url: {url}");
                    sleep(Duration::from_secs(5)).await;
                }
            }
        }
    }

    async fn connect(
        &mut self,
        url: String,
    ) -> Result<SplitStream<WebSocketStream<MaybeTlsStream<TcpStream>>>, Error> {
        let (stream, _) = connect_async(url.into_client_request().unwrap()).await?;
        let (write, read) = stream.split();
        self.write = Some(write);
        Ok(read)
    }

    async fn send(&mut self, message: String) -> Result<(), Error> {
        let write = self.write.as_mut();

        match write {
            Some(w) => w.send(Message::Text(message.into())).await,
            None => Err(Error::AlreadyClosed),
        }
    }

    pub async fn subscribe(&mut self, subscription: &Subscription) -> Result<(), Error> {
        let symbol = &subscription.1;
        if let Some(_) = self.subscribed_tickers.get(symbol) {
            return Ok(());
        }
        if self.run_on_backup {
            self.backup_prices.write().await.subscribe(&subscription);
            return Ok(());
        }

        let subscribe_message = format!("+{}", symbol);
        self.send(subscribe_message).await?;

        self.subscribed_tickers.insert(symbol.into());
        Ok(())
    }

    pub async fn unsubscribe(&mut self, subscription: &Subscription) -> Result<(), Error> {
        let symbol = &subscription.1;
        if let None = self.subscribed_tickers.get(symbol) {
            return Ok(());
        }
        if self.run_on_backup {
            self.backup_prices.write().await.unsubscribe(&subscription);
            return Ok(());
        }

        let unsubscribe_message = format!("-{}", symbol);
        self.send(unsubscribe_message).await?;

        self.subscribed_tickers.remove(symbol);
        Ok(())
    }

    pub async fn get_price(&self, symbol: &String) -> Option<TimeSeriesData> {
        if self.run_on_backup {
            return self.backup_prices.read().await.get_price(symbol);
        }
        None
    }
}

impl WSListen for DistributorClient {
    async fn receive(&mut self, message: String) {
        if message == "" {
            println!("received ping");
            return;
        }

        match serde_json::from_str::<TimeSeriesData>(&message) {
            Ok(msg) => {
                let subscription = Subscription(Channel::StockBars, msg.sym.clone());

                let txes = self
                    .users
                    .read()
                    .await
                    .get_users_by_subscription(&subscription);

                let event = msg.sym.strip_prefix("I:").unwrap_or(&msg.sym).to_string();

                match txes {
                    Some(txes) => {
                        let message = WarpMessage::text(
                            serde_json::to_string(&ResponseMessage::EventMessage {
                                ch: Channel::StockBars,
                                ev: event,
                                res: msg,
                            })
                            .unwrap(),
                        );

                        for tx in txes {
                            tx.send(message.clone()).unwrap();
                        }
                    }
                    None => {
                        info!("no workers subscribed to {}, unsubscribing", msg.sym);
                        self.unsubscribe(&subscription).await.unwrap();
                    }
                }
            }
            Err(err) => {
                println!("raw message: {}", message);
                println!("Error deserializing: {:?}", err);
            }
        }
    }
}
