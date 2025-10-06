// https://kb.dxfeed.com/en/products/unusual-options-screener-api.html

export enum UnusualTradeType {
    DARK_POOL = 'Dark Pool',
    SWEEP = 'Sweep',
    CANCELED = 'Canceled',
    OTHER = 'Other'
}

export interface DxFeedData {
    us: string;
    up: number;
    s: string;
    clp: 'C' | 'P';
    e: number;
    st: number;
    m: number;
    p: number;
    sz: number;
    bp: number;
    ap: number;
    sc: string;
    dv: number;
    oi: number;
    t: number;
}
