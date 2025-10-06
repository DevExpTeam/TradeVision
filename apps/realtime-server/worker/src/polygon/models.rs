use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Debug)]
pub struct PolygonApiResponse<T> {
    // adjusted: bool,
    pub next_url: Option<String>,
    #[serde(rename = "queryCount")]
    pub query_count: Option<u32>,
    pub request_id: String,
    pub results: Option<T>,
    #[serde(rename = "resultsCount")]
    pub results_count: Option<u32>,
    pub status: String,
    pub ticker: Option<String>,
}

#[derive(Serialize, Deserialize, Debug, Clone)]
pub struct PolygonAggsResult {
    pub c: f32,
    pub h: f32,
    pub l: f32,
    // pub n: Option<u32>,
    pub o: f32,
    pub t: i64,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub v: Option<f32>,
    // pub vw: Option<f64>,
}

#[derive(Serialize, Deserialize, Debug)]
pub struct PolygonTickersResult {
    pub active: bool,
    pub cik: Option<String>,
    pub composite_figi: Option<String>,
    pub currency_name: Option<String>,
    pub last_updated_utc: Option<String>,
    pub locale: String,
    pub market: String,
    pub name: Option<String>,
    pub primary_exchange: Option<String>,
    pub share_class_figi: Option<String>,
    pub ticker: String,
    #[serde(rename = "type")]
    pub investment_type: Option<String>,
}

#[derive(Serialize, Deserialize)]
pub struct TickerChange {
    pub ticker: String,
}
#[derive(Serialize, Deserialize)]
pub struct PolygonTickerChangeEvent {
    pub date: String,
    pub ticker_change: TickerChange,
    #[serde(rename = "type")]
    pub event_type: String,
}
#[derive(Serialize, Deserialize)]
pub struct PolygonTickerChangesResult {
    pub events: Vec<PolygonTickerChangeEvent>,
    pub name: String,
}

#[derive(Serialize, Deserialize, Debug, Clone)]
pub struct PolygonStockSessionResult {
    pub price: Option<f32>,
    pub last_updated: Option<u64>,
}

#[derive(Serialize, Deserialize, Debug, Clone)]
pub struct PolygonSnapshotResult {
    pub ticker: String,
    pub value: Option<f32>,
    pub last_updated: Option<u64>,
    pub session: Option<PolygonStockSessionResult>,
}
