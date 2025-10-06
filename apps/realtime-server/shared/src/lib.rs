use futures_util::stream::SplitStream;
use futures_util::StreamExt;
use serde::{Deserialize, Serialize};
use std::fmt;
use std::sync::Arc;
use tokio::{net::TcpStream, sync::RwLock};
use tokio_tungstenite::tungstenite::Error;
use tokio_tungstenite::{MaybeTlsStream, WebSocketStream};

pub mod macros;
pub mod market_time;

#[derive(Serialize, Deserialize, Debug, Clone)]
pub struct TimeSeriesData {
    pub sym: String,
    pub t: u64,
    pub o: f32,
    pub h: f32,
    pub l: f32,
    pub c: f32,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub v: Option<u32>,
}

#[derive(Copy, Clone, PartialEq)]
pub enum Cluster {
    Stocks,
    Indices,
}
impl From<String> for Cluster {
    fn from(s: String) -> Self {
        match s.as_str() {
            "stocks" => Cluster::Stocks,
            "indices" => Cluster::Indices,
            _ => panic!("Invalid cluster"),
        }
    }
}
impl fmt::Display for Cluster {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        match self {
            Cluster::Stocks => write!(f, "stocks"),
            Cluster::Indices => write!(f, "indices"),
        }
    }
}

#[allow(async_fn_in_trait)]
pub trait WSListen {
    async fn listen(
        client: Arc<RwLock<impl WSListen>>,
        mut read: SplitStream<WebSocketStream<MaybeTlsStream<TcpStream>>>,
    ) -> Result<(), Error> {
        while let Some(message) = read.next().await {
            let message = message?.into_text().unwrap().to_string();
            client.write().await.receive(message).await;
        }
        Ok(())
    }

    async fn receive(&mut self, message: String);
}
