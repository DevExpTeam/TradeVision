use serde_repr::{Deserialize_repr, Serialize_repr};

#[derive(Serialize_repr, Deserialize_repr, Eq, PartialEq, Hash, Debug, Clone)]
#[repr(u8)]
pub enum Channel {
    StockBars,
}

#[derive(Serialize_repr, Deserialize_repr, Eq, PartialEq, Hash, Debug, Clone)]
#[repr(u8)]
pub enum FetchChannel {
    HistoricalStockBars,
}

#[derive(Serialize_repr, Deserialize_repr, Eq, PartialEq, Hash, Debug, Clone)]
#[repr(u8)]
pub enum Status {
    Ok,
    Error,
}

#[derive(Eq, PartialEq, Hash, Clone, Debug)]
pub struct Subscription(pub Channel, pub String);
