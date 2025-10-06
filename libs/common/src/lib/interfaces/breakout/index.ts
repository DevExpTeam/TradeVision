export interface BreakOutRecord {
    symbol: string;
    breakout_dates: string[];
    last_breakout_date: string;
    last_breakout_price: number;
    last_update_date: number;
}

export interface BreakOutByDayRecord {
    date: string;
    symbols: string[];
}

export interface LatestDateRecord {
    date: string;
}

export interface LatestBreakoutDatesRecord {
    date: string;
    breakoutLength: number;
}
