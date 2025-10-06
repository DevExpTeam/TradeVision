export interface TradierExpirationResponse {
    expirations: { date: Array<string> };
}

export interface TradierStrikesResponse {
    strikes: { strike: Array<number> };
}

export interface TradierOptionChainResponse {
    options: { option: Array<TradierOptionChainRecord> };
}

export interface TraiderSingleOptionChainResponse {
    quotes: { quote: TradierOptionChainRecord };
}

export interface TradierOptionChainRecord {
    symbol: string;
    description: string;
    exch: string;
    type: string;
    last: number;
    change: number;
    volume: number;
    open: number | null;
    high: number | null;
    low: number | null;
    close: number | null;
    bid: number;
    ask: number;
    underlying: string;
    strike: number;
    greeks?: {
        delta: number;
        gamma: number;
        theta: number;
        vega: number;
        rho: number;
        phi: number;
        bid_iv: number;
        mid_iv: number;
        ask_iv: number;
        smv_vol: number;
        updated_at: string;
    };
    change_percentage: number;
    average_volume: number;
    last_volume: number;
    trade_date: number;
    prevclose: number;
    week_52_high: number;
    week_52_low: number;
    bidsize: number;
    bidexch: string;
    bid_date: number;
    asksize: number;
    askexch: string;
    ask_date: number;
    open_interest: number;
    contract_size: number;
    expiration_date: string;
    expiration_type: string;
    option_type: string;
    root_symbol: string;
}
