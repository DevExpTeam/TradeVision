import { EMA, MACD, RSI, SMA } from '@debut/indicators';
import {
    LightWeightChartTime,
    StockChartInterval,
    StockChartRecord,
    StockChartRecordDefined
} from '@optionswatch/common';
import isNil from 'lodash/isNil';
import mean from 'lodash/mean';
import sum from 'lodash/sum';

export type BandSeries = Array<{ time: LightWeightChartTime; value: number }>;
type MacdSeries = Array<{ time: LightWeightChartTime; macdh: number }>;
type MeanPriceSeries = Array<{ time: LightWeightChartTime; meanPrice: number }>;

export class TrendScore {
    priceSeries: Array<StockChartRecordDefined> = [];
    referencePriceSeries: Array<StockChartRecordDefined> = [];
    macdhSeries: MacdSeries = [];
    meanPriceSeries: MeanPriceSeries = [];
    hasEnoughData: boolean;

    constructor(args: { priceSeries: Array<StockChartRecord>; referencePriceSeries: Array<StockChartRecord> }) {
        this.hasEnoughData = true;
        if (this.hasEnoughData) {
            const { querySeries, referenceSeries } = this.alignReferenceSeries(args);
            this.priceSeries = querySeries;
            this.referencePriceSeries = referenceSeries;
            this.macdhSeries = this.getMacdhSeries();
            this.meanPriceSeries = this.getMeanPriceSeries();
        }
    }

    validateData = (priceSeries: Array<StockChartRecord>): boolean => {
        const MIN_NUM_DAYS_TRADED_REQUIRED = 90;
        return priceSeries.length >= MIN_NUM_DAYS_TRADED_REQUIRED;
    };

    alignReferenceSeries = (args: {
        priceSeries: Array<StockChartRecord>;
        referencePriceSeries: Array<StockChartRecord>;
    }): { querySeries: Array<StockChartRecordDefined>; referenceSeries: Array<StockChartRecordDefined> } => {
        const { priceSeries, referencePriceSeries } = args;
        const referenceMap = referencePriceSeries.reduce((acc, x) => {
            acc[JSON.stringify(x.time)] = x;
            return acc;
        }, {} as { [key: string]: StockChartRecord });
        const finalRefSeries = [] as Array<StockChartRecordDefined>;
        const finalQuerySeries = [] as Array<StockChartRecordDefined>;

        for (const queryRecord of priceSeries) {
            const definedRecord = this.isValidRecord(queryRecord);
            if (definedRecord === null) continue;
            const refRecord = referenceMap[JSON.stringify(definedRecord.time)];
            const definedRefRecord = this.isValidRecord(refRecord);
            if (definedRefRecord === null) continue;

            finalRefSeries.push(definedRefRecord);
            const finalDefinedRecord = isNil(definedRecord.volume)
                ? {
                      ...definedRecord,
                      volume: definedRefRecord?.volume
                  }
                : definedRecord;
            finalQuerySeries.push(finalDefinedRecord);
        }
        return { querySeries: finalQuerySeries, referenceSeries: finalRefSeries };
    };

    isValidRecord = (record?: StockChartRecord): StockChartRecordDefined | null => {
        if (isNil(record)) return null;
        if (!isNil(record.open) && !isNil(record.close) && !isNil(record.high) && !isNil(record.low)) {
            return {
                time: record.time,
                open: record.open,
                close: record.close,
                high: record.high,
                low: record.low,
                volume: record.volume
            } as StockChartRecordDefined;
        }
        return null;
    };

    getMeanPriceSeries = (): MeanPriceSeries => {
        return this.priceSeries.map((x) => ({
            time: x.time,
            meanPrice: mean([x.close, x.high, x.low, x.open])
        }));
    };

    getMacdhSeries = (): MacdSeries => {
        const periodFast = 12;
        const periodSlow = 26;
        const signalPeriod = 9;
        const macd = new MACD(periodFast, periodSlow, signalPeriod);
        return this.priceSeries.map((x) => ({ time: x.time, macdh: macd.nextValue(x.close)?.histogram }));
    };

    band10 = (): BandSeries => {
        const period = 13;
        const scores: BandSeries = [];
        this.priceSeries.forEach((x, i) => {
            if (i < period) {
                scores.push({ time: x.time, value: Number.NaN });
                return;
            }
            const { high, low, open, close } = x;
            const { high: previousHigh } = this.priceSeries[i - 1];
            const subset = this.priceSeries.slice(i - period, i);
            if (high > Math.max(...subset.map((x) => x.high)) && close > open && high > previousHigh) {
                scores.push({ time: x.time, value: 1 });
            } else if (low < Math.min(...subset.map((x) => x.low)) && close < open && high < previousHigh) {
                scores.push({ time: x.time, value: 0 });
            } else {
                scores.push({ time: x.time, value: 0 });
            }
        });
        return scores;
    };

    band9 = (): BandSeries => {
        const emaLongPeriod = 23;
        const ema = new EMA(emaLongPeriod);
        return this.meanPriceSeries.map((x) => {
            const { meanPrice } = x;
            const emaMeanPrice = ema.nextValue(meanPrice);
            if (isNil(emaMeanPrice)) return { time: x.time, value: Number.NaN };
            return { time: x.time, value: meanPrice > emaMeanPrice ? 1 : 0 };
        });
    };

    band8 = (): BandSeries => {
        const period = 15;
        const scores: BandSeries = [];
        this.priceSeries.forEach((x, i) => {
            if (i < period) {
                scores.push({ time: x.time, value: Number.NaN });
                return;
            }
            const subset = this.priceSeries.slice(i - period, i + 1);
            const numUpCandle = subset.reduce((acc, x) => {
                return acc + (x.close > x.open ? 1 : 0);
            }, 0);
            const numDownCandle = subset.reduce((acc, x) => {
                return acc + (x.close <= x.open ? 1 : 0);
            }, 0);
            scores.push({ time: x.time, value: numUpCandle > numDownCandle ? 1 : 0 });
        });
        return scores;
    };

    band7 = (): BandSeries => {
        const period = 8;
        const scores: BandSeries = [];
        const ema = new EMA(period);
        const emaMeanSeries = this.meanPriceSeries.map((x) => ({ time: x.time, emaMean: ema.nextValue(x.meanPrice) }));
        emaMeanSeries.forEach((x, i) => {
            const { emaMean: previousEmaMean } = emaMeanSeries[i - 1] ?? {};
            const { emaMean: currentEmaMean } = x;
            if (isNil(currentEmaMean) || isNil(previousEmaMean)) {
                scores.push({ time: x.time, value: Number.NaN });
                return;
            }
            if (currentEmaMean > previousEmaMean) {
                scores.push({ time: x.time, value: 1 });
            } else {
                scores.push({ time: x.time, value: 0 });
            }
        });
        return scores;
    };

    band6 = (): BandSeries => {
        const period = 23;
        const scores: BandSeries = [];
        const ema = new EMA(period);
        const emaCloseSeries = this.priceSeries.map((x) => ({ time: x.time, emaClose: ema.nextValue(x.close) }));

        this.meanPriceSeries.forEach((x, i) => {
            const { emaClose } = emaCloseSeries[i];
            const { meanPrice } = x;
            if (isNil(emaClose)) {
                scores.push({ time: x.time, value: Number.NaN });
                return;
            }
            scores.push({ time: x.time, value: meanPrice > emaClose ? 1 : 0 });
        });

        return scores;
    };

    band5 = (interval?: StockChartInterval): BandSeries => {
        const period =
            (interval === StockChartInterval.ONE_DAY && 200) || (interval === StockChartInterval.ONE_WEEK && 52) || 52;
        const rpSma = new SMA(period);

        const rpSeries = this.priceSeries.map((x, i) => {
            const ref = this.referencePriceSeries[i];
            const { close: referenceClose } = ref ?? {};
            const close = x.close;
            if (isNil(referenceClose) || isNil(close)) return { time: x.time, rp: Number.NaN };
            return { time: x.time, rp: (100 * close) / referenceClose };
        });
        const maRpSeries = rpSeries.map((x) => ({ time: x.time, maRp: rpSma.nextValue(x.rp) }));
        const mrpSeries = rpSeries.map((x, i) => {
            const { maRp } = maRpSeries[i];
            if (isNil(maRp) || isNil(x.rp)) return { time: x.time, mrp: Number.NaN };
            return { time: x.time, mrp: 100 * (x.rp / maRp - 1) };
        });

        return mrpSeries.map((x) => ({ time: x.time, value: x.mrp / 10 }));
    };

    band4 = (): BandSeries => {
        return this.macdhSeries.map((x, i) => {
            const { macdh: previousMacdh } = this.macdhSeries[i - 1] ?? {};
            const { macdh: macd } = x;
            if (isNil(macd) || isNil(previousMacdh)) return { time: x.time, value: Number.NaN };
            if (macd > 0 && previousMacdh > 0 && macd > previousMacdh) return { time: x.time, value: 1 };
            if (macd < 0 && previousMacdh < 0 && macd < previousMacdh) return { time: x.time, value: 0 };
            return { time: x.time, value: 0 };
        });
    };

    band3 = (): BandSeries => {
        return this.macdhSeries.map((x) => ({
            time: x.time,
            value: x.macdh >= 0 ? 1 : 0
        }));
    };

    band2 = (): BandSeries => {
        const period = 12;
        const volDiffSeries = this.priceSeries.map((x) => {
            const volDiff = x.close > x.open ? x.volume : -x.volume;
            return { time: x.time, volDiff };
        });
        return volDiffSeries.map((x, i) => {
            if (i < period) return { time: x.time, value: Number.NaN };
            const trailingVolArray = volDiffSeries.slice(i - period + 1, i + 1).map((x) => x.volDiff);
            const sumTrailingVol = sum(trailingVolArray);
            const isGreen = sumTrailingVol > 0 ? 1 : 0;
            return { time: x.time, value: isGreen };
        });
    };

    band1 = (): BandSeries => {
        const rsiPeriod = 14;
        const emaPeriod = 14;
        const overBuyThreshold = 58;
        const overSellThreshold = 42;

        const rsi = new RSI(rsiPeriod);
        const ema = new EMA(emaPeriod);

        const rsiSeries = this.priceSeries.map((x) => ({ time: x.time, rsi: rsi.nextValue(x.close) }));
        const emaRsiSeries = rsiSeries.map((x) => ({ time: x.time, emaRsi: ema.nextValue(x.rsi) }));

        return emaRsiSeries.map((x, i) => {
            if (i < rsiPeriod) return { time: x.time, value: Number.NaN };
            if (x.emaRsi >= overBuyThreshold) return { time: x.time, value: 1 };
            if (x.emaRsi < overSellThreshold) return { time: x.time, value: 0 };
            return { time: x.time, value: 0 };
        });
    };

    getScore = (): Array<StockChartRecord> => {
        if (!this.hasEnoughData) {
            return this.priceSeries.map((x) => ({ ...x, score: undefined } as StockChartRecord));
        }
        const bandArray = [
            this.band1(),
            this.band2(),
            this.band3(),
            this.band4(),
            this.band5(),
            this.band6(),
            this.band7(),
            this.band8(),
            this.band9(),
            this.band10()
        ];
        const scoreDictionary: { [key: string]: number } = {};
        for (let dateIndex = 0; dateIndex < bandArray[0].length; dateIndex++) {
            const givenDateScores = bandArray.map((band) => band[dateIndex]);
            const dateSet = new Set(givenDateScores.map((x) => x.time));
            if (dateSet.size > 1) {
                throw new Error('Date mismatch');
            }
            const date = JSON.stringify(Array.from(dateSet)[0]);
            const scoreSum = givenDateScores.reduce((acc, x) => acc + x.value, 0);
            scoreDictionary[date] = scoreSum;
        }
        return this.priceSeries.map((x) => {
            const score = scoreDictionary[JSON.stringify(x.time)];
            return { ...x, score } as StockChartRecord;
        });
    };
}
