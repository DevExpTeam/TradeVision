import { OptionLegDetails } from './base';
import { IEvent } from '@dxfeed/api';

export enum DxFeedDataType {
    STRIKES = 'strikes',
    EXPIRATION = 'expiration',
    CONTRACTS = 'contracts'
}

export interface DxFeedOptionsIpfPayload {
    // expDate: list of contracts
    [DxFeedDataType.CONTRACTS]?: { [key: string]: Array<string> };
    // list of expiration dates
    [DxFeedDataType.EXPIRATION]?: Array<string>;
    // list of strikes
    [DxFeedDataType.STRIKES]?: { [key: string]: Array<number> };
}

export type DxFeedChainMap = { [key: string]: OptionLegDetails };

export interface DxFeedQuote extends IEvent {
    bidPrice: number | 'NaN';
    askPrice: number | 'NaN';
}

export interface DxFeedGreeks extends IEvent {
    price: number | 'NaN';
    volatility: number | 'NaN';
    delta: number | 'NaN';
    gamma: number | 'NaN';
    theta: number | 'NaN';
    rho: number | 'NaN';
    vega: number | 'NaN';
}

export interface DxFeedTrade extends IEvent {
    dayVolume: number | 'NaN';
}

export interface DxFeedSummary extends IEvent {
    openInterest: number | 'NaN';
    prevDayVolume: number | 'NaN';
}
