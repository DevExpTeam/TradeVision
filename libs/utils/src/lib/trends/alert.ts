import { PriceChartRecord, OldTrendsAlertType, StockChartRecord, SecurityType } from '@optionswatch/common';
import { TrendScore } from './score';
import _ from 'lodash';
import { lightWeightTimeToString } from '../common';

const LOWER_BOUND_THRESHOLD = 5;
const UPPER_BOUND_THRESHOLD = 6;
const DIFF_THRESHOLD = 3;
const LAST_N_SCORE_DETECTION = 5;
const MIN_NUM_DAYS_TRADED_REQUIRED = 90;

export class TrendAlert {
    referencePriceSeries: Array<StockChartRecord>;

    constructor(referencePriceSeries: Array<PriceChartRecord>) {
        this.referencePriceSeries = referencePriceSeries as Array<StockChartRecord>;
    }

    run(args: {
        date: string;
        symbol?: string;
        name?: string;
        marketCap?: number;
        securityType?: SecurityType;
        priceSeries: Array<PriceChartRecord>;
    }) {
        const { date, symbol, name, marketCap, securityType, priceSeries } = args;
        if (_.isNil(symbol) || _.isNil(name) || _.isNil(marketCap) || _.isNil(priceSeries) || _.isNil(securityType))
            return;
        if (priceSeries.length < MIN_NUM_DAYS_TRADED_REQUIRED) {
            console.log(`Not enough data for ${symbol}. ${priceSeries.length} days traded`);
            return;
        }
        const latestDate = lightWeightTimeToString(priceSeries[priceSeries.length - 1]?.time);
        if (latestDate !== date) {
            console.log(`Data for ${symbol} is not up to date. Latest date: ${latestDate}. Required date: ${date}`);
            return;
        }
        const trendScoreCalc = new TrendScore({
            priceSeries: priceSeries as Array<StockChartRecord>,
            referencePriceSeries: this.referencePriceSeries
        });
        if (!trendScoreCalc.hasEnoughData) return;
        const lastNScoreArr = trendScoreCalc
            .getScore()
            .slice(-LAST_N_SCORE_DETECTION)
            .flatMap((x) => {
                const d = lightWeightTimeToString(x?.time);
                if (_.isNil(x.score) || _.isNil(d)) return [];
                return [{ date: d, score: x.score }];
            });
        if (lastNScoreArr.length < LAST_N_SCORE_DETECTION) return;
        const alertList = this.runAlertIdentification(lastNScoreArr);
        const lastAlert = alertList[alertList.length - 1];
        const { date: lastAlertDate, score, alertType, scoreDiff } = lastAlert;
        if (date !== lastAlertDate) return;
        return {
            date,
            symbol,
            name,
            security_type: securityType,
            alert_type: alertType,
            market_cap: marketCap,
            score: score,
            score_diff: scoreDiff
        };
    }

    identifyAlertType(
        currentScore: number,
        minus1Score: number,
        minus2Score?: number,
        minus3Score?: number
    ): [OldTrendsAlertType, number] {
        if (currentScore === minus1Score) return [OldTrendsAlertType.FLAT, 0];
        const scoreDiff = currentScore - minus1Score;
        if (currentScore < minus1Score) {
            if (currentScore <= LOWER_BOUND_THRESHOLD) {
                if (minus1Score >= UPPER_BOUND_THRESHOLD) {
                    const diff1 = minus3Score && minus2Score ? minus3Score - minus2Score : 0;
                    const diff2 = minus2Score ? minus2Score - minus1Score : 0;
                    const diff3 = minus1Score - currentScore;
                    const crossThreshold = diff1 + diff2 + diff3 >= DIFF_THRESHOLD || diff3 >= DIFF_THRESHOLD;
                    if (crossThreshold) {
                        return [OldTrendsAlertType.DOWN, scoreDiff];
                    }
                }
            }
        }
        if (currentScore > minus1Score) {
            if (currentScore >= UPPER_BOUND_THRESHOLD) {
                if (minus1Score <= LOWER_BOUND_THRESHOLD) {
                    const diff1 = minus3Score && minus2Score ? minus2Score - minus3Score : 0;
                    const diff2 = minus2Score ? minus1Score - minus2Score : 0;
                    const diff3 = currentScore - minus1Score;
                    const crossThreshold = diff1 + diff2 + diff3 >= DIFF_THRESHOLD || diff3 >= DIFF_THRESHOLD;
                    if (crossThreshold) {
                        return [OldTrendsAlertType.UP, scoreDiff];
                    }
                }
            }
        }
        return [OldTrendsAlertType.FLAT, scoreDiff];
    }

    runAlertIdentification(scoreList: Array<{ date: string; score: number }>) {
        const alertList: Array<{ date: string; score: number; alertType: OldTrendsAlertType; scoreDiff: number }> = [];
        let previousAlertType: OldTrendsAlertType;
        scoreList.forEach(({ date, score }, i) => {
            const minus1Score = scoreList[i - 1]?.score;
            const minus2Score = scoreList[i - 2]?.score;
            const minus3Score = scoreList[i - 3]?.score;
            const [alertType, scoreDiff] = this.identifyAlertType(score, minus1Score, minus2Score, minus3Score);
            const mergeAlertType = previousAlertType === alertType ? OldTrendsAlertType.FLAT : alertType;
            previousAlertType = alertType;
            alertList.push({ date, score, alertType: mergeAlertType, scoreDiff });
        });
        return alertList;
    }
}
