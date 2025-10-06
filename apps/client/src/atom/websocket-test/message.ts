import { Channel, FetchChannel } from './channel';

export enum MessageType {
    Auth = 'a',
    Subscribe = 's',
    Unsubscribe = 'u',
    Status = 'st',
    Event = 'e',
    Fetch = 'f'
}

interface BaseMessage {
    type: MessageType;
}

export enum Status {
    OK,
    ERROR
}

export interface AuthMessage extends BaseMessage {
    type: MessageType.Auth;
    token: string;
}

export interface SubscribeMessage extends BaseMessage {
    type: MessageType.Subscribe | MessageType.Unsubscribe;
    ch: Channel;
    ev: string;
}

export interface StatusMessage extends BaseMessage {
    type: MessageType.Status;
    status: Status;
    req: MessageType;
}

export interface EventMessage<T extends Channel> extends BaseMessage {
    type: MessageType.Event;
    ch: T;
    ev: string;
    res: EventMessageResponse<T>;
}
export interface FetchMessage<T extends FetchChannel> extends BaseMessage {
    type: MessageType.Fetch;
    ch: T;
    ev: string[];
    res: FetchMessageResponse<T>;
}
export type ResponseMessage<T extends Channel | FetchChannel> = T extends Channel
    ? EventMessage<T>
    : T extends FetchChannel
    ? FetchMessage<T>
    : never;

export interface StockBarChannelData {
    sym: string;
    t: number;
    o: number;
    h: number;
    l: number;
    c: number;
    v: number;
}

export type UnwrappedEventMessageResponse<T extends Channel> = T extends Channel.StockBars
    ? StockBarChannelData
    : never;

export type EventMessageResponse<T extends Channel> = UnwrappedEventMessageResponse<T> | Status.ERROR;

export type UnwrappedFetchMessageResponse<T extends FetchChannel> = T extends FetchChannel.HistoricalStockBars
    ? StockBarChannelData[]
    : never;

export type FetchMessageResponse<T extends FetchChannel> = UnwrappedFetchMessageResponse<T> | Status.ERROR;

export type Message = AuthMessage | SubscribeMessage | StatusMessage | ResponseMessage<any>;
