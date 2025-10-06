use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Debug)]
#[serde(tag = "ev")]
pub enum PolygonMessage {
    #[serde(rename = "status")]
    StatusMessage { status: String, message: String },
    #[serde(rename = "A", alias = "AM")]
    AggregateData {
        sym: String,
        v: Option<u32>,
        // av: u32,
        // op: Option<f32>,
        // vw: f32,
        o: f32,
        c: f32,
        h: f32,
        l: f32,
        // a: f32,
        // z: u32,
        s: u64,
        // e: u64,
    },
    #[serde(rename = "FMV")]
    FairMarketValueData {
        sym: String,
        t: u64,
        fmv: f32,
        // v: Option<u32>,
    },
}
