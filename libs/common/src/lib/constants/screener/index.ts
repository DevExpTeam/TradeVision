import { StockChartRecord, TrendsAiMetadata, TrendsAllPredictionsResponse } from '../../interfaces';
import { TrendsAlertType } from '../common';
import { QueryOp, SortDir, FilterControl } from '../common/table';

export type ScreenerTickerName = { id: string; name?: string };

export type RawBarChartScreenerRecord = {
    beta?: number;
    dividendExDate?: string;
    epsDate?: string;
    etfName?: string;
    hasOptions?: boolean;
    lastPrice?: number;
    nextEarningsDate?: string;
    optionsImpliedVolatilityPercentile1y?: number;
    optionsPutCallOpenInterestRatio?: number;
    optionsPutCallVolumeRatio?: number;
    optionsTotalOpenInterest?: number;
    optionsTotalVolume?: number;
    optionsWeightedImpliedVolatility?: number;
    historicVolatility30d?: number;
    standardDeviation?: number;
    symbol?: string;
    symbolCode?: string;
    symbolName?: string;
    symbolType?: string;
    weightedAlpha?: number;
    marketCap?: number;
    percentChange?: number;
};

export enum ScreenerDBCol {
    SYMBOL = 'symbol',
    NAME = 'name',
    SECURITY_TYPE = 'security_type',
    STOCK_PRICE = 'stock_price_current',
    STD_DEV = 'standard_deviation',
    OPTIONS_VOL = 'options_volume',
    PUT_CALL_OPTIONS_RATIO = 'put_call_options_ratio',
    OI = 'open_interest',
    IV_PERCENTILE = 'iv_percentile_1_yr',
    IV = 'iv',
    EX_DIVIDEND_DATE_EPOCH = 'ex_dividend_date_epoch',
    LAST_EARNINGS_EPOCH = 'last_earnings_date_epoch',
    NEXT_EARNINGS_EPOCH = 'next_earnings_date_epoch',
    BETA = 'beta_1_yr',
    WEIGHTED_ALPHA = 'weighted_alpha',
    PERCENT_CHANGE = 'percent_change',
    MARKET_CAP = 'market_cap',
    HISTORIC_30D_VOLATILITY = 'historic_30d_volatility',
    LAST_UPDATED_DATE_EPOCH = 'last_updated_date_epoch'
}

export enum ScreenerCol {
    ID = 'id',
    NAME = 'name',
    SECURITY_TYPE = 'securityType',
    STOCK_PRICE = 'stockPriceCurrent',
    STD_DEV = 'standardDeviation',
    OPTIONS_VOL = 'optionsVolume',
    PUT_CALL_OPTIONS_RATIO = 'putCallOptionsRatio',
    OI = 'openInterest',
    IV_PERCENTILE = 'ivPercentile',
    MARKET_CAP = 'marketCap',
    PERCENT_CHANGE = 'percentChange',
    BETA = 'beta',
    WEIGHTED_ALPHA = 'weightedAlpha',
    DAYS_FROM_NEXT_DIV = 'daysFromNextDividendDate',
    DAYS_FROM_NEXT_EARNINGS = 'daysFromNextEarningsDate',
    DAYS_FROM_LAST_EARNINGS = 'daysSinceLastEarningsDate',
    HISTORIC_30D_VOLATILITY = 'historic_30d_volatility',
    TREND_ALERT_TYPE = 'trendAlertType',
    TREND_ALERT_DIFF = 'trendAlertDiff',
    HAS_OPTIONS = 'hasOptions',
    SUPPORT = 'support',
    RESISTANCE = 'resistance',
    SECTOR = 'sector',
    SUPPORT_LAST_UPDATED = 'support_last_updated'
}

export function mapScreenerColToDBCol(col: ScreenerCol): ScreenerDBCol | null {
    switch (col) {
        case ScreenerCol.ID:
            return ScreenerDBCol.SYMBOL;
        case ScreenerCol.NAME:
            return ScreenerDBCol.NAME;
        case ScreenerCol.SECURITY_TYPE:
            return ScreenerDBCol.SECURITY_TYPE;
        case ScreenerCol.STOCK_PRICE:
            return ScreenerDBCol.STOCK_PRICE;
        case ScreenerCol.STD_DEV:
            return ScreenerDBCol.STD_DEV;
        case ScreenerCol.OPTIONS_VOL:
            return ScreenerDBCol.OPTIONS_VOL;
        case ScreenerCol.PUT_CALL_OPTIONS_RATIO:
            return ScreenerDBCol.PUT_CALL_OPTIONS_RATIO;
        case ScreenerCol.OI:
            return ScreenerDBCol.OI;
        case ScreenerCol.IV_PERCENTILE:
            return ScreenerDBCol.IV_PERCENTILE;
        case ScreenerCol.MARKET_CAP:
            return ScreenerDBCol.MARKET_CAP;
        case ScreenerCol.PERCENT_CHANGE:
            return ScreenerDBCol.PERCENT_CHANGE;
        case ScreenerCol.BETA:
            return ScreenerDBCol.BETA;
        case ScreenerCol.WEIGHTED_ALPHA:
            return ScreenerDBCol.WEIGHTED_ALPHA;
        case ScreenerCol.DAYS_FROM_NEXT_DIV:
            return ScreenerDBCol.EX_DIVIDEND_DATE_EPOCH;
        case ScreenerCol.DAYS_FROM_NEXT_EARNINGS:
            return ScreenerDBCol.NEXT_EARNINGS_EPOCH;
        case ScreenerCol.DAYS_FROM_LAST_EARNINGS:
            return ScreenerDBCol.LAST_EARNINGS_EPOCH;
        case ScreenerCol.HISTORIC_30D_VOLATILITY:
            return ScreenerDBCol.HISTORIC_30D_VOLATILITY;
        default:
            return null;
    }
}

export const WARNING_COLUMNS = [ScreenerCol.DAYS_FROM_NEXT_DIV, ScreenerCol.DAYS_FROM_NEXT_EARNINGS];

export type ScreenerRecord = {
    [ScreenerCol.ID]: string;
    [ScreenerCol.NAME]?: string;
    [ScreenerCol.SECURITY_TYPE]?: string;
    [ScreenerCol.STOCK_PRICE]: number;
    [ScreenerCol.STD_DEV]?: number;
    [ScreenerCol.OPTIONS_VOL]?: number;
    [ScreenerCol.PUT_CALL_OPTIONS_RATIO]?: number;
    [ScreenerCol.OI]?: number;
    [ScreenerCol.IV_PERCENTILE]?: number;
    [ScreenerCol.MARKET_CAP]?: number;
    [ScreenerCol.PERCENT_CHANGE]?: number;
    [ScreenerCol.BETA]?: number;
    [ScreenerCol.WEIGHTED_ALPHA]?: number;
    [ScreenerCol.DAYS_FROM_NEXT_DIV]?: number;
    [ScreenerCol.DAYS_FROM_NEXT_EARNINGS]?: number;
    [ScreenerCol.DAYS_FROM_LAST_EARNINGS]?: number;
    [ScreenerCol.HISTORIC_30D_VOLATILITY]?: number;
    updatedAt: number;
    watchlistIdArr?: Array<{ watchlistId: string; color: string }>;
    [ScreenerCol.TREND_ALERT_TYPE]?: TrendsAlertType;
    [ScreenerCol.TREND_ALERT_DIFF]?: number;
    [ScreenerCol.HAS_OPTIONS]?: boolean;
    [ScreenerCol.SUPPORT]?: number;
    [ScreenerCol.RESISTANCE]?: number;
    [ScreenerCol.SECTOR]?: string;
    [ScreenerCol.SUPPORT_LAST_UPDATED]?: number;
};

export type ScreenerDataResponse = {
    rows: Array<ScreenerRecord>;
    updatedAt: number;
};

export type ScreenerTickerNameResponse = {
    rows: ScreenerTickerName[];
};

export type BarChartScreenerResponse = {
    data: Array<ScreenerRecord>;
};

export type ScreenerState = {
    searchTicker?: string;
    sortControls: Array<{ field: string; sort: 'asc' | 'desc' | null | undefined }>;
    filterControls: Array<FilterControl<ScreenerCol>>;
    eventWarningChecked: boolean;
};

export interface HomepageStockData {
    symbol: string;
    name: string;
    lastPrice?: number;
    percentChange?: number;
}

export enum SecurityType {
    STOCK = 'Stock',
    ETF = 'ETF'
}

export const DEFAULT_SCREENER_SORT = [{ field: ScreenerCol.IV_PERCENTILE, sort: SortDir.DESC }];

export const DEFAULT_FILTER_CONTROLS: Array<FilterControl<ScreenerCol>> = [
    {
        columnName: ScreenerCol.OI,
        operator: QueryOp.GT,
        query: { lower: '0', upper: null }
    }
];

export interface PricePredictionData {
    predictionData?: TrendsAllPredictionsResponse['data'] | null;
    priceData?: StockChartRecord[] | undefined;
    metadata?: TrendsAiMetadata | null;
}
