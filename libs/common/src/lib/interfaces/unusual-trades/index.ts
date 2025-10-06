export interface IUnusualTradeRecord {
    createdAt: number;
    updatedAt: number;
    id: number;
    ts: string;
    date: string;
    ticker: string;
    contract: string;
    expiration: string;
    strike: number;
    last_price: number;
    sentiment: 0 | 1;
    otm: number;
    trade: string;
    pop: number;
    premium: number;
    less_than_million: boolean;
    size: number;
    relative_size: number;
}
