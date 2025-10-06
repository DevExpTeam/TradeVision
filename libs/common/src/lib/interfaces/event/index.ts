export interface StocksChartEvent {
    dateString: string;
    earningsReleased: boolean;
    x: number;
    price: string;
    metadata: {
        name: string;
        hour: 'BeforeMarket' | 'AfterMarket' | 'DuringTrading' | 'TBD';
        epsActual?: number;
        epsEstimate?: number;
        epsDifference?: number;
        surprisePercent?: number;
        currency?: string;
    };
}

export interface StockEventForChart {
    dateString: string;
    dateParsed: number;
    earningsReleased: boolean;
    time?: string;
    timezone?: string;
    metadata: {
        name: string;
        epsActual?: number;
        epsEstimate?: number;
        epsDifference?: number;
        surprisePercent?: number;
        currency?: string;
    };
    yoyChangePercentage?: string | null;
    yoyChange?: string | null;
}

export interface EconomicsRecord {
    createdAt: number | null;
    updatedAt: number;
    id: number;
    actual?: string;
    country: string;
    estimate?: string;
    event: string;
    impact: 'low' | 'medium' | 'high';
    prev?: string;
    date: string;
    datetime: string;
    unit?: string;
}

export enum EventCol {
    ACTUAL = 'actual',
    COUNTRY = 'country',
    ESTIMATE = 'estimate',
    EVENT = 'event',
    IMPACT = 'impact',
    PREV = 'prev',
    DATE = 'datetime',
    UNIT = 'unit',
    CHANGE = 'change'
}
