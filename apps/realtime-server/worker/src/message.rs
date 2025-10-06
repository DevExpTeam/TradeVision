use crate::types::{Channel, FetchChannel, Status};
use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Debug, PartialEq)]
pub enum MessageType {
    #[serde(rename = "a")]
    Auth,
    #[serde(rename = "s")]
    Subscribe,
    #[serde(rename = "u")]
    Unsubscribe,
    #[serde(rename = "st")]
    Status,
    #[serde(rename = "e")]
    Event,
}

#[derive(Serialize, Deserialize, Debug)]
#[serde(tag = "type")]
pub enum Message {
    #[serde(rename = "a")]
    AuthMessage { token: String },
    #[serde(rename = "s")]
    SubscribeMessage { ch: Channel, ev: String },
    #[serde(rename = "u")]
    UnsubscribeMessage { ch: Channel, ev: String },
    #[serde(rename = "f")]
    FetchMessage { ch: FetchChannel, ev: Vec<String> },
}

#[derive(Serialize, Deserialize, Debug)]
pub struct StatusMessage {
    #[serde(rename = "type")]
    pub t: MessageType,
    pub req: MessageType,
    pub status: Status,
}

#[derive(Serialize, Deserialize, Debug)]
#[serde(tag = "type")]
pub enum ResponseMessage<T> {
    #[serde(rename = "e")]
    EventMessage { ch: Channel, ev: String, res: T },
    #[serde(rename = "f")]
    FetchMessage {
        ch: FetchChannel,
        ev: Vec<String>,
        res: T,
    },
}
