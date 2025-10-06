import { TechnicalIndicatorMap } from '../../interfaces';

export const RED_HEX = '#C20028';
export const GREEN_HEX = '#2D9B3A';

export const STOCK_CHART_PADDING_FRAC = 0.1;
export const STOCK_CHART_LAST_PRICE_FRAC_RANGE = 0.2;

// export const STOCK_CHART_TOP_BAR_HEIGHT = 64;
export const STOCK_CHART_TOP_BAR_HEIGHT = 54;
export const STOCK_CHART_BOTTOM_BAR_HEIGHT = 39;

export enum TechnicalIndicatorType {
    BB = 'bb',
    // EMA_20 = 'ema_20',
    SMA_20 = 'sma_20',
    SMA_50 = 'sma_50',
    SMA_150 = 'sma_150',
    SMA_200 = 'sma_200',
    RSI = 'rsi',
    MRSI = 'mrsi',
    TREND = 'trend',
    BREAKOUT = 'breakout',
    GEX = 'gex',
    SUPPORT_HISTORY = 'support_history'
    // MACD = 'macd',
}

export const DEFAULT_TECHNICAL_INDICATOR_MAP: TechnicalIndicatorMap = {
    // [TechnicalIndicatorType.EMA_20]: null,
    [TechnicalIndicatorType.SMA_20]: false,
    [TechnicalIndicatorType.SMA_50]: false,
    [TechnicalIndicatorType.SMA_150]: false,
    [TechnicalIndicatorType.SMA_200]: false,
    [TechnicalIndicatorType.BB]: false,
    [TechnicalIndicatorType.RSI]: false,
    [TechnicalIndicatorType.MRSI]: false,
    [TechnicalIndicatorType.SUPPORT_HISTORY]: false,
    [TechnicalIndicatorType.BREAKOUT]: false,
    [TechnicalIndicatorType.GEX]: true,
    [TechnicalIndicatorType.TREND]: true

    // [TechnicalIndicatorType.MACD]: false,
};

// The number of days to show on the stock chart on the initial load
export const STOCK_CHART_INITIAL_DAYS = 30;

export enum StockChartInterval {
    ONE_MINUTE = '1m',
    FIVE_MINUTES = '5m',
    FIFTEEN_MINUTES = '15m',
    ONE_HOUR = '1h',
    ONE_DAY = '1D',
    ONE_WEEK = '1W',
    ONE_MONTH = '1M',
    THREE_MONTH = '3M',
    SIX_MONTH = '6M',
    ONE_YEAR = '1Y'
}

export const StockChartIntervalSecs: { [key in StockChartInterval]: number } = {
    [StockChartInterval.ONE_MINUTE]: 60,
    [StockChartInterval.FIVE_MINUTES]: 300,
    [StockChartInterval.FIFTEEN_MINUTES]: 900,
    [StockChartInterval.ONE_HOUR]: 3600,
    [StockChartInterval.ONE_DAY]: 86400,
    [StockChartInterval.ONE_WEEK]: 604800,
    [StockChartInterval.ONE_MONTH]: 2592000,
    [StockChartInterval.THREE_MONTH]: 7776000,
    [StockChartInterval.SIX_MONTH]: 15552000,
    [StockChartInterval.ONE_YEAR]: 31536000
};

export enum StockChartDateRange {
    ONE_DAY = '1D',
    ONE_WEEK = '1W',
    ONE_MONTH = '1M',
    THREE_MONTHS = '3M',
    SIX_MONTHS = '6M',
    ONE_YEAR = '1Y',
    TWO_YEARS = '2Y'
}

export const DataRangeInMothsConf = {
    [StockChartDateRange.ONE_MONTH]: 1,
    [StockChartDateRange.THREE_MONTHS]: 3,
    [StockChartDateRange.SIX_MONTHS]: 6,
    [StockChartDateRange.ONE_YEAR]: 12,
    [StockChartDateRange.TWO_YEARS]: 24
};

export type TechnicalIndicatorColors = 'main' | string;

export const INDICATOR_COLOR_DISPLAY_NAME: {
    [key in TechnicalIndicatorType]: {
        color: TechnicalIndicatorColors;
        displayName: string;
    };
} = {
    [TechnicalIndicatorType.SMA_20]: { color: 'main', displayName: 'MA(20)' },
    [TechnicalIndicatorType.SMA_50]: {
        color: 'brightYellow',
        displayName: 'MA(50)'
    },
    [TechnicalIndicatorType.SMA_150]: { color: 'purple', displayName: 'MA(150)' },
    [TechnicalIndicatorType.SMA_200]: { color: 'brown', displayName: 'MA(200)' },
    [TechnicalIndicatorType.BB]: { color: 'orange', displayName: 'BB(20)' },
    [TechnicalIndicatorType.RSI]: { color: 'amber', displayName: 'RSI(15)' },
    [TechnicalIndicatorType.TREND]: { color: 'green', displayName: 'TREND' },
    [TechnicalIndicatorType.BREAKOUT]: { color: 'green', displayName: 'BREAKOUT' },
    [TechnicalIndicatorType.MRSI]: { color: 'blue', displayName: 'MRSI' },
    [TechnicalIndicatorType.GEX]: { color: 'teal', displayName: 'Current' },
    [TechnicalIndicatorType.SUPPORT_HISTORY]: { color: 'teal', displayName: 'Support History' }
};

export enum PriceLineType {
    BREAKEVEN = 'Break-Even',
    CURRENT_PRICE = 'Last',
    MAX = 'Max',
    MIN = 'Min'
}

export const STOCKS_EVENTS_PLACEHOLDER_TOTAL = 10;

export enum DrawingType {
    Trendline = 'TrendLine',
    HorizontalLine = 'HorizontalLine',
    Box = 'Box',
    VerticalLine = 'VerticalLine',
    TextBox = 'TextBox',
    Measure = 'Measure'
}
