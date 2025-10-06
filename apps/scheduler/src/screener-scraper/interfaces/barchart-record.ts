export default interface IBarChartRecord {
    beta?: number | null;
    dividendExDate?: string | null;
    epsDate?: string | null;
    etfName?: string | null;
    hasOptions: boolean;
    historicVolatility30d?: number | null;
    lastPrice?: number | null;
    marketCap?: number | null;
    nextEarningsDate?: string | null;
    optionsImpliedVolatilityPercentile1y?: number | null;
    optionsPutCallOpenInterestRatio?: number | null;
    optionsPutCallVolumeRatio?: number | null;
    optionsTotalOpenInterest?: number | null;
    optionsTotalVolume?: number | null;
    optionsWeightedImpliedVolatility?: number | null;
    percentChange?: number | null;
    percentChange2dAgo?: number | null;
    percentChange3m?: number | null;
    standardDeviation?: number | null;
    symbol: string;
    symbolCode: string;
    symbolName?: string | null;
    symbolType: number;
    timeCode?: string | null;
    weightedAlpha?: number | null;
    industryGroup?: string | null;
}
