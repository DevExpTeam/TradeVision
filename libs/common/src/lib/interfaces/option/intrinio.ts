export interface IntrinioRealTimeChainResponse {
    chain: Array<IntrinioRealTimeChainRecord>;
}

export interface IntrinioDelayedChainResponse {
    chain: Array<IntrinioDelayedChainRecord>;
}

interface OptionDetails {
    code: string;
    ticker: string;
    expiration: string;
    strike: number;
    type: 'put' | 'call';
}

export interface IntrinioDelayedChainRecord {
    option: OptionDetails;
    prices: {
        ask_high: number | null;
        ask_low: number | null;
        bid_high: number | null;
        bid_low: number | null;
        close: number | null;
        close_ask: number | null;
        close_ask_size: number | null;
        close_ask_time: string | null;
        close_bid: number | null;
        close_bid_size: number | null;
        close_bid_time: string | null;
        close_size: number | null;
        close_time: string | null;
        date: string | null;
        delta: number | null;
        exercise_style: 'A' | 'E' | 'B';
        gamma: number | null;
        high: number | null;
        implied_volatility: number | null;
        low: number | null;
        mark: number | null;
        open: number | null;
        open_ask: number | null;
        open_bid: number | null;
        open_interest: number | null;
        theta: number | null;
        vega: number | null;
        volume: number | null;
    };
}

export interface IntrinioRealTimeChainRecord {
    option: OptionDetails;
    price: {
        last: number | null;
        last_size: number | null;
        last_timestamp: string | null;
        volume: number | null;
        ask: number | null;
        ask_size: number | null;
        ask_timestamp: string | null;
        bid: number | null;
        bid_size: number | null;
        bid_timestamp: string | null;
        open_interest: number | null;
        exercise_style: 'A' | 'E' | 'B';
    };
    stats: {
        implied_volatility: number | null;
        delta: number | null;
        gamma: number | null;
        theta: number | null;
        vega: number | null;
        underlying_price: number | null;
    };
}
