export enum UnusualTradeFilterCol {
    TICKER = 'ticker',
    CONTRACT = 'contract',
    EXPIRATION = 'expiration',
    STRIKE = 'strike',
    LAST_PRICE = 'last_price',
    SENTIMENT = 'sentiment',
    OTM = 'otm',
    POP = 'pop',
    LESS_THAN_MILLION = 'less_than_million',
    IS_BUY = 'is_buy',
    IS_PUT = 'is_put',
    TRADE = 'trade'
}

export enum UnusualTradeNonFilterCol {
    TS = 'ts',
    PREMIUM = 'premium',
    SIZE = 'size',
    RELATIVE_SIZE = 'relative_size',
    DATE = 'date',
    NAME = 'name'
}

export enum UnusualTradeSentiment {
    BULLISH = 1,
    BEARISH = 0
}

export const UnusualTradeCol = { ...UnusualTradeFilterCol, ...UnusualTradeNonFilterCol };
export type UnusualTradeCol = (typeof UnusualTradeCol)[keyof typeof UnusualTradeCol];

export type UnusualTradeRecord = {
    [UnusualTradeCol.TS]: number;
    [UnusualTradeCol.DATE]: string;
    [UnusualTradeCol.NAME]: string;
    [UnusualTradeCol.TICKER]: string;
    [UnusualTradeCol.NAME]: string;
    [UnusualTradeCol.CONTRACT]: string;
    [UnusualTradeCol.EXPIRATION]: string;
    [UnusualTradeCol.STRIKE]: number;
    [UnusualTradeCol.LAST_PRICE]: number;
    [UnusualTradeCol.SENTIMENT]: UnusualTradeSentiment;
    [UnusualTradeCol.OTM]: number;
    [UnusualTradeCol.TRADE]: string;
    [UnusualTradeCol.POP]: number;
    [UnusualTradeCol.PREMIUM]: number;
    [UnusualTradeCol.LESS_THAN_MILLION]: boolean;
    [UnusualTradeCol.SIZE]: number;
    [UnusualTradeCol.RELATIVE_SIZE]: number;
    [UnusualTradeCol.IS_BUY]: boolean;
    [UnusualTradeCol.IS_PUT]: boolean;
};

export enum Tabs {
    SAFE_BETS = 'safe_bets',
    MOST_UNUSUAL = 'most_unusual',
    TOP_POSITION = 'top_position',
    LONG_SHOT = 'long_shot'
}
