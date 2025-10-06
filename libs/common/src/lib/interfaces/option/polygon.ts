export interface PolygonOptionChainRecord {
    break_even_price?: number;
    day: {
        change: number;
        change_percent: number;
        close: number;
        high: number;
        last_updated: number;
        low: number;
        open: number;
        previous_close: number;
        volume: number;
        vwap: number;
    };
    details: {
        contract_type: 'put' | 'call' | 'other';
        exercise_style: 'american' | 'european' | 'bermudan';
        expiration_date: string;
        shares_per_contract: number;
        strike_price: number;
        ticker: string;
    };
    underlying_asset: {
        change_to_break_even: number;
        last_updated: number;
        price: number;
        ticker: string;
        timeframe: string;
    };
    greeks?: {
        delta?: number;
        gamma?: number;
        theta?: number;
        vega?: number;
    };
    implied_volatility?: number;
    last_quote: {
        ask: number;
        ask_size: number;
        bid: number;
        bid_size: number;
        last_updated: number;
        midpoint: number;
        timeframe: 'DELAYED' | 'REAL-TIME';
    };
    open_interest: number;
}

export interface PolygonOptionChainResponse {
    results: Array<PolygonOptionChainRecord>;
    next_url?: string;
}
export interface PolygonSnapshotResponse {
    results?: Array<{
        ticker: string;
        value?: number;
        name: string;
        session?: {
            close: number;
            price?: number;
            change_percent?: number;
        };
    }>;
    status: string;
}
export interface PolygonSingleOptionChainResponse {
    results: PolygonOptionChainRecord;
}

export interface PolygonMarketStatusResponse {
    exchanges: {
        nasdaq: 'extended-hours' | 'closed' | 'open';
        nyse: 'extended-hours' | 'closed' | 'open';
        otc: 'extended-hours' | 'closed' | 'open';
    };
}

export interface PolygonStockSplitResponse {
    results?: { execution_date: string; id: string; split_from: number; split_to: number; ticker: string }[];
    status: string;
}
