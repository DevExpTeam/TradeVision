import { TechnicalIndicatorType } from '../../constants';
import { TrendsAiMetadata } from '../trends';

// selectedDateStockPrice is the price of the stock on the date (x-axis) that is hovered over
// hoveredPrice is the price of the stock on the y-axis that is hovered over
export type StockChartHoveredInfo = {
    date?: string;
    selectedDateStockPrice?: number;
    selectedDateStockVolume?: number;
    selectedDateStockVolumeColor?: string;
    selectedDateDirectionColor?: string;
    isEarningsEvent?: boolean;
    isFutureEvent?: boolean;
    isUp?: boolean;
};

export type LightweightTimeObj = {
    year: number;
    month: number;
    day: number;
    epoch: number;
};

export type PrevCurrentPrice = {
    prev: StockChartRecord | undefined;
    current: StockChartRecord;
};

export type DateToPrevCurrentPriceMap = {
    [key: string]: PrevCurrentPrice;
};

export type IndicatorSeriesData = {
    [key in TechnicalIndicatorType]: {
        [key: string]: Array<{ time: LightweightTimeObj; value: number }>;
    };
};

// export type TechnicalIndicatorSeriesMap = {
//   [key in TechnicalIndicatorType]: boolean;
// };

export interface StockChartResponse {
    data: StockChartRecord[];
}

export interface TrendsAllPredictionsResponse {
    data: { [key: string]: number };
    metadata: TrendsAiMetadata;
}

export type TechnicalIndicatorMap = { [key in TechnicalIndicatorType]: boolean };

export type LightWeightChartTime = { year: number; month: number; day: number; epoch: number };

export interface StockChartRecord {
    time: LightWeightChartTime;
    open?: number;
    high?: number;
    low?: number;
    close?: number;
    volume?: number;
    score?: number;
}
export type StockChartRecordDefined = {
    time: LightWeightChartTime;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
};

export interface StockChartPriceRecord {
    time: LightWeightChartTime;
    open: number;
    high: number;
    low: number;
    close: number;
}

export interface StockChartVolumeRecord {
    time: LightWeightChartTime;
    value: number;
    color: string;
}

// Server
export interface PriceChartRecord {
    time?: LightWeightChartTime;
    open?: number;
    high?: number;
    low?: number;
    close?: number;
    volume?: number;
}

export interface TradierDailyPriceRecordResponse {
    history: { day: Array<TradierDailyPriceRecord> };
}

export interface TradierDailyPriceRecord {
    date: string;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
}
