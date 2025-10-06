extern crate pretty_env_logger;
#[macro_use]
extern crate log;

use auth::{AuthGuard, AuthStatus, AuthenticationType};
use backup_prices::BackupPricesJob;
use data::DataService;
use distributor_ws::DistributorClient;
use dotenvy::dotenv;
use futures_util::{
    stream::{SplitSink, SplitStream},
    SinkExt, StreamExt, TryFutureExt,
};
use message::{MessageType, ResponseMessage, StatusMessage};
use polygon::PolygonAPI;
use shared::Cluster;
use std::{
    collections::{HashMap, HashSet},
    env,
    sync::{
        atomic::{AtomicUsize, Ordering},
        Arc,
    },
};
use tokio::sync::mpsc::UnboundedSender;
use tokio::sync::{
    mpsc::{self, error::SendError},
    RwLock,
};
use tokio_stream::wrappers::UnboundedReceiverStream;
use types::{Channel, FetchChannel, Status, Subscription};
use users::Users;
use warp::ws::{Message, WebSocket};
use warp::Filter;

#[macro_use]
extern crate shared;

mod auth;
mod backup_prices;
mod data;
mod db;
mod distributor_ws;
mod mem_cache;
mod message;
mod polygon;
mod tests;
mod types;
mod users;

static NEXT_USER_ID: AtomicUsize = AtomicUsize::new(1);

#[tokio::main]
async fn main() {
    dotenv().ok();
    pretty_env_logger::init();

    let (users, stocks, indices, auth, data) = get_filters().await;
    let websocket_route = get_routes(users, stocks, indices, auth, data).await;

    // env_var!("PORT");

    warp::serve(websocket_route)
        .run(([0, 0, 0, 0], env_var!("PORT").parse::<u16>().unwrap()))
        .await;
}

async fn get_filters() -> (
    Arc<RwLock<Users>>,
    Arc<RwLock<DistributorClient>>,
    Arc<RwLock<DistributorClient>>,
    Arc<RwLock<AuthGuard>>,
    Arc<RwLock<DataService>>,
) {
    let environment = env_var!("ENV");
    let (stocks_distributor_url, indices_distributor_url) = match environment.as_str() {
        "prod" => (
            env_var!("STOCKS_DISTRIBUTOR_URL"),
            env_var!("INDICES_DISTRIBUTOR_URL"),
        ),
        "dev" => (
            format!(
                "ws://localhost:{}/ws",
                env_var!("STOCKS_DISTRIBUTOR_PORT_LOCAL")
            ),
            format!(
                "ws://localhost:{}/ws",
                env_var!("INDICES_DISTRIBUTOR_PORT_LOCAL")
            ),
        ),
        _ => panic!("env: ENV must be either prod or dev."),
    };

    let whitelist: Option<HashSet<String>> = env::var("WHITELIST")
        .and_then(|v| Ok(v.split(',').map(|s| s.to_string()).collect()))
        .ok();

    let auth = AuthGuard::new(
        env_var!("FIREBASE_API_KEY"),
        env_var!("ADMIN_AUTH_TOKEN"),
        whitelist,
    );
    let users = Arc::new(RwLock::new(Users::default()));

    let data = DataService::new(env_var!("POLYGON_API_TOKEN"), env_var!("REDIS_URL")).await;

    let distributor_api_token = env_var!("DISTRIBUTOR_API_TOKEN");

    let indices_on_backup = env::var("INDICES_ON_BACKUP")
        .and_then(|_| Ok(true))
        .unwrap_or(false);

    let stocks_on_backup = env::var("STOCKS_ON_BACKUP")
        .and_then(|_| Ok(true))
        .unwrap_or(false);

    let backup_prices = BackupPricesJob::new(users.clone(), env_var!("POLYGON_API_TOKEN"));

    let stocks = DistributorClient::new(
        users.clone(),
        stocks_distributor_url,
        distributor_api_token.clone(),
        backup_prices.clone(),
        stocks_on_backup,
    )
    .await;
    let indices = DistributorClient::new(
        users.clone(),
        indices_distributor_url,
        distributor_api_token,
        backup_prices,
        indices_on_backup,
    )
    .await;

    (users, stocks, indices, auth, data)
}

async fn get_routes(
    users: Arc<RwLock<Users>>,
    stocks: Arc<RwLock<DistributorClient>>,
    indices: Arc<RwLock<DistributorClient>>,
    auth: Arc<RwLock<AuthGuard>>,
    data: Arc<RwLock<DataService>>,
) -> impl Filter<Extract = impl warp::Reply, Error = warp::Rejection> + Clone {
    let users = warp::any().map(move || users.clone());
    let stocks = warp::any().map(move || stocks.clone());
    let indices = warp::any().map(move || indices.clone());
    let auth = warp::any().map(move || auth.clone());
    let data = warp::any().map(move || data.clone());

    let ip_list: Arc<RwLock<HashMap<String, u16>>> = Arc::new(RwLock::new(HashMap::new()));
    let ip_list = warp::any().map(move || ip_list.clone());

    let forwarded_for = warp::header::optional::<String>("x-forwarded-for");

    // GET /chat -> websocket upgrade
    warp::path("ws")
        // The `ws()` filter will prepare Websocket handshake...
        .and(warp::ws())
        .and(forwarded_for)
        .and(users)
        .and(stocks)
        .and(indices)
        .and(auth)
        .and(data)
        .and(ip_list)
        .map(
            |ws: warp::ws::Ws,
             addr: Option<String>,
             users,
             stocks,
             indices,
             auth,
             data,
             ip_list| {
                ws.on_upgrade(move |socket| {
                    user_connected(socket, users, stocks, indices, auth, data, ip_list, addr)
                })
            },
        )
}

struct SessionManager {
    id: usize,
    users: Arc<RwLock<Users>>,
    stocks: Arc<RwLock<DistributorClient>>,
    indices: Arc<RwLock<DistributorClient>>,
    data: Arc<RwLock<DataService>>,
    tx: UnboundedSender<Message>,
    ws_rx: SplitStream<WebSocket>,
    uid: String,
    abort_handles: Vec<tokio::task::AbortHandle>,
}

impl SessionManager {
    pub async fn new(
        id: usize,
        ws: WebSocket,
        users: Arc<RwLock<Users>>,
        stocks: Arc<RwLock<DistributorClient>>,
        indices: Arc<RwLock<DistributorClient>>,
        uid: String,
        data: Arc<RwLock<DataService>>,
    ) -> Self {
        users.write().await.add_user(id);

        info!("unknown user connected ({id})");

        let (ws_tx, ws_rx) = ws.split();

        let (tx, rx) = mpsc::unbounded_channel();
        let rx = UnboundedReceiverStream::new(rx);

        let mut manager = SessionManager {
            id,
            users,
            stocks,
            indices,
            data,
            tx,
            ws_rx,
            uid,
            abort_handles: Vec::new(),
        };

        manager.spawn_tx_passthrough(rx, ws_tx);

        manager
    }

    fn spawn_tx_passthrough(
        &mut self,
        mut rx: UnboundedReceiverStream<Message>,
        mut ws_tx: SplitSink<WebSocket, Message>,
    ) {
        let uid = self.uid.clone();
        let task = tokio::spawn(async move {
            while let Some(message) = rx.next().await {
                ws_tx
                    .send(message)
                    .unwrap_or_else(|e| {
                        warn!("websocket send error '{e}' ({uid})");
                    })
                    .await;
            }
        });
        self.abort_handles.push(task.abort_handle());
    }

    fn send(&self, message: String) -> Result<(), SendError<Message>> {
        self.tx.send(Message::text(message))
    }

    fn close(&self) -> Result<(), SendError<Message>> {
        self.tx.send(Message::close())
    }

    async fn listen(&mut self) {
        let mut interval = tokio::time::interval(tokio::time::Duration::from_secs(30));
        let mut has_responded = true;
        loop {
            tokio::select! {
                Some(result) = self.ws_rx.next() => {
                    let msg = match result {
                        Ok(msg) => msg,
                        Err(e) => {
                            warn!("websocket receive error '{e} ({})", self.id);
                            break;
                        }
                    };

                    if msg.is_close() {
                        break;
                    }

                    let msg = msg.to_str().unwrap();

                    if msg == "" {
                        has_responded = true;
                        continue;
                    }

                    match serde_json::from_str::<message::Message>(msg) {
                        Ok(msg) => {
                            self.handle_message(msg).await;
                        }
                        Err(e) => {
                            warn!(
                                "error deserializing user message '{e}' ({}) {:?}",
                                self.id, msg
                            );
                        }
                    }
                }
                _ = interval.tick() => {
                    if !has_responded {
                        warn!("user did not pong in time {}", self.uid);
                        self.close().unwrap();
                        break;
                    }
                    has_responded = false;
                    self.send("".into()).unwrap();
                }
            }
        }
        info!("user disconnected {}", self.id);
        self.on_disconnect().await;
    }

    async fn on_disconnect(&self) {
        self.users
            .write()
            .await
            .delete_user(self.id, &self.tx, &self.uid);
        self.abort_handles.iter().for_each(|h| h.abort());
    }

    async fn handle_message(&self, msg: message::Message) {
        match msg {
            message::Message::SubscribeMessage { ch, ev } => {
                if self.users.read().await.get_num_subscriptions(self.id) > 5 {
                    warn!("user has too many subscriptions ({})", self.id);
                    return;
                }
                self.handle_subscribe_message(ch, ev).await;
            }
            message::Message::UnsubscribeMessage { ch, ev } => {
                self.handle_unsubscribe_message(ch, ev).await;
            }
            message::Message::FetchMessage { ch, ev } => {
                self.handle_fetch_message(ch, ev).await;
            }
            _ => {}
        }
    }

    async fn handle_unsubscribe_message(&self, channel: Channel, event: String) {
        let subscription = Subscription(channel, event.clone());

        self.users
            .write()
            .await
            .remove_subscription(self.id, &self.tx, &subscription);
        if !self.users.read().await.subscription_exists(&subscription) {
            let distributor = match event.starts_with("I:") {
                true => self.indices.clone(),
                false => self.stocks.clone(),
            };
            let result = distributor.write().await.unsubscribe(&subscription).await;
            match result {
                Ok(_) => {
                    info!("user unsubscribed {:?}", event);
                }
                Err(e) => {
                    warn!("error unsubcribing to {:?} '{e}'", event);
                }
            }
        }
    }

    async fn handle_subscribe_message(&self, channel: Channel, event: String) {
        match channel {
            Channel::StockBars => {
                let asset_type = self.data.read().await.asset_type(&event).await;
                if asset_type.is_none() {
                    let response = serde_json::to_string(&ResponseMessage::EventMessage {
                        ch: channel,
                        ev: event,
                        res: Status::Error,
                    })
                    .unwrap();
                    self.send(response).unwrap();
                    return;
                }
                let asset_type = asset_type.unwrap();
                let symbol = PolygonAPI::format_symbol(&event, &asset_type);

                let subscription = Subscription(channel.clone(), symbol.clone());

                let distributor = match asset_type {
                    Cluster::Indices => &self.indices,
                    Cluster::Stocks => &self.stocks,
                };

                if !self.users.read().await.subscription_exists(&subscription) {
                    let result = distributor.write().await.subscribe(&subscription).await;
                    match result {
                        Ok(_) => {
                            info!("user subscribed {:?}", subscription.1);
                        }
                        Err(e) => {
                            warn!("error subscribing to {:?} '{e}'", subscription.1);
                        }
                    }
                }

                self.users.write().await.add_subscription(
                    self.id,
                    self.tx.clone(),
                    subscription.clone(),
                );

                let data = distributor.read().await.get_price(&symbol).await;

                if let Some(data) = data {
                    self.send(
                        serde_json::to_string(&ResponseMessage::EventMessage {
                            ch: channel,
                            ev: event,
                            res: data,
                        })
                        .unwrap(),
                    )
                    .unwrap();
                }
            }
        };
    }

    async fn handle_fetch_message(&self, channel: FetchChannel, event: Vec<String>) {
        match channel {
            FetchChannel::HistoricalStockBars => {
                if event.len() < 2 {
                    warn!("invalid event format");
                    return;
                }

                let (symbol, interval) = (&event[0], &event[1]);

                let from_date = event.get(2).and_then(|d| d.parse::<i64>().ok());

                let candles = self
                    .data
                    .write()
                    .await
                    .historical_stock_bars(&symbol, interval.into(), from_date)
                    .await;

                let response = match candles {
                    Some(candles) => serde_json::to_string(&ResponseMessage::FetchMessage {
                        ch: channel,
                        ev: event,
                        res: candles,
                    })
                    .unwrap(),
                    None => {
                        warn!("no candles for {symbol}");
                        serde_json::to_string(&ResponseMessage::FetchMessage {
                            ch: channel,
                            ev: event,
                            res: Status::Error,
                        })
                        .unwrap()
                    }
                };
                self.send(response).unwrap();
            }
        };
    }
}

async fn user_connected(
    ws: WebSocket,
    users: Arc<RwLock<Users>>,
    stocks: Arc<RwLock<DistributorClient>>,
    indices: Arc<RwLock<DistributorClient>>,
    auth: Arc<RwLock<AuthGuard>>,
    data: Arc<RwLock<DataService>>,
    ip_list: Arc<RwLock<HashMap<String, u16>>>,
    ip: Option<String>,
) {
    match ip.clone() {
        Some(ip) => {
            if ip_list.read().await.get(&ip).is_some_and(|c| *c > 1) {
                return;
            }
            ip_list
                .write()
                .await
                .entry(ip.clone())
                .and_modify(|c| *c += 1)
                .or_insert(1);
        }
        None => {}
    }

    let (mut ws_tx, mut ws_rx) = ws.split();

    // wait for auth message, timeout after 5 seconds
    let response = tokio::time::timeout(tokio::time::Duration::from_secs(5), ws_rx.next()).await;
    let token = match response {
        Ok(Some(Ok(message))) => {
            let message = message.to_str();
            if message.is_err() {
                remove_ip(ip, ip_list).await;
                return;
            }
            let auth_message = serde_json::from_str::<message::Message>(message.unwrap()).ok();
            match auth_message {
                Some(message::Message::AuthMessage { token }) => Some(token),
                _ => None,
            }
        }
        _ => None,
    };

    if token.is_none() {
        remove_ip(ip, ip_list).await;
        return;
    }

    let id = NEXT_USER_ID.fetch_add(1, Ordering::Relaxed);

    let result = auth
        .read()
        .await
        .validate_session_token(token.unwrap().as_str())
        .await;

    let user_id = match result {
        AuthStatus::Authenticated(auth_type) => {
            let uid = match auth_type {
                AuthenticationType::Admin => {
                    info!("admin authenticated ({})", id);
                    "admin".into()
                }
                AuthenticationType::User(user) => {
                    let num_connections = users.read().await.num_connections_under_uid(&user.id);

                    // if the user has more than 2 connections, don't allow them to connect
                    if num_connections + 1 > 2 {
                        info!("failed to auth: user has max connections ({})", user.id);
                        remove_ip(ip, ip_list).await;
                        return;
                    }

                    users.write().await.add_uid_connection(user.id.clone());

                    info!("user authenticated ({})", id);

                    user.id
                }
            };

            let response = serde_json::to_string(&StatusMessage {
                t: MessageType::Status,
                req: MessageType::Auth,
                status: Status::Ok,
            })
            .unwrap();

            ws_tx.send(Message::text(response)).await.ok();

            uid
        }
        AuthStatus::NotWhitelisted => {
            info!("user not whitelisted ({})", id);
            ws_tx.send(Message::text("DNR")).await.ok();
            remove_ip(ip, ip_list).await;
            return;
        }
        AuthStatus::NotAuthenticated => {
            info!("user not authenticated ({})", id);
            remove_ip(ip, ip_list).await;
            return;
        }
    };

    let ws = ws_rx.reunite(ws_tx).unwrap();

    let mut session = SessionManager::new(id, ws, users, stocks, indices, user_id, data).await;
    session.listen().await;

    remove_ip(ip, ip_list).await;
}

async fn remove_ip(ip: Option<String>, ip_list: Arc<RwLock<HashMap<String, u16>>>) {
    match ip {
        Some(ip) => {
            ip_list
                .write()
                .await
                .entry(ip.clone())
                .and_modify(|c| *c -= 1);

            if ip_list.read().await.get(&ip).is_some_and(|c| *c == 0) {
                ip_list.write().await.remove(&ip);
            }
        }
        None => {}
    }
}
