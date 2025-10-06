import { StockChartRecord } from '@optionswatch/common';
import { BandSeries, TrendScore } from '../lib/trends/score';
import * as fs from 'fs';
import * as path from 'path';

type ResultsDictionary = {
    band1: BandSeries;
    band2: BandSeries;
    band3: BandSeries;
    band4: BandSeries;
    band5: BandSeries;
    band6: BandSeries;
    band7: BandSeries;
    band8: BandSeries;
    band9: BandSeries;
    band10: BandSeries;
    score: BandSeries;
};

describe('Trend Score', () => {
    let aaplData: Array<StockChartRecord>;
    let spyData: Array<StockChartRecord>;
    let results: ResultsDictionary;

    beforeAll(() => {
        const aaplDataPath = path.resolve(__dirname, 'data/daily_stock_AAPL.json');
        const spyDataPath = path.resolve(__dirname, 'data/daily_stock_SPY.json');
        const resultsPath = path.resolve(__dirname, 'data/trend_score_results.json');

        aaplData = JSON.parse(fs.readFileSync(aaplDataPath, 'utf-8')) as Array<StockChartRecord>;
        spyData = JSON.parse(fs.readFileSync(spyDataPath, 'utf-8')) as Array<StockChartRecord>;
        results = JSON.parse(fs.readFileSync(resultsPath, 'utf-8')) as ResultsDictionary;
    });

    test('Band 1', () => {
        const trendScore = new TrendScore({ priceSeries: aaplData, referencePriceSeries: spyData });
        const band1LastN = trendScore.band1().slice(-10);
        expect(band1LastN).toEqual(results.band1);
    });

    test('Band 2', () => {
        const trendScore = new TrendScore({ priceSeries: aaplData, referencePriceSeries: spyData });
        const band2LastN = trendScore.band2().slice(-10);
        expect(band2LastN).toEqual(results.band2);
    });

    test('Band 3', () => {
        const trendScore = new TrendScore({ priceSeries: aaplData, referencePriceSeries: spyData });
        const band3LastN = trendScore.band3().slice(-10);
        expect(band3LastN).toEqual(results.band3);
    });

    test('Band 4', () => {
        const trendScore = new TrendScore({ priceSeries: aaplData, referencePriceSeries: spyData });
        const band4LastN = trendScore.band4().slice(-10);
        expect(band4LastN).toEqual(results.band4);
    });

    test('Band 5', () => {
        const trendScore = new TrendScore({ priceSeries: aaplData, referencePriceSeries: spyData });
        const band5LastN = trendScore.band5().slice(-10);
        expect(band5LastN).toEqual(results.band5);
    });

    test('Band 6', () => {
        const trendScore = new TrendScore({ priceSeries: aaplData, referencePriceSeries: spyData });
        const band6LastN = trendScore.band6().slice(-10);
        expect(band6LastN).toEqual(results.band6);
    });

    test('Band 7', () => {
        const trendScore = new TrendScore({ priceSeries: aaplData, referencePriceSeries: spyData });
        const band7LastN = trendScore.band7().slice(-10);
        expect(band7LastN).toEqual(results.band7);
    });

    test('Band 8', () => {
        const trendScore = new TrendScore({ priceSeries: aaplData, referencePriceSeries: spyData });
        const band8LastN = trendScore.band8().slice(-10);
        expect(band8LastN).toEqual(results.band8);
    });

    test('Band 9', () => {
        const trendScore = new TrendScore({ priceSeries: aaplData, referencePriceSeries: spyData });
        const band9LastN = trendScore.band9().slice(-10);
        expect(band9LastN).toEqual(results.band9);
    });

    test('Band 10', () => {
        const trendScore = new TrendScore({ priceSeries: aaplData, referencePriceSeries: spyData });
        const band10LastN = trendScore.band10().slice(-10);
        expect(band10LastN).toEqual(results.band10);
    });

    test('Total Score', () => {
        const trendScore = new TrendScore({ priceSeries: aaplData, referencePriceSeries: spyData });
        const scoreLastN = trendScore
            .getScore()
            .slice(-10)
            .map((x) => ({ time: x.time, score: x.score }));
        expect(scoreLastN).toEqual(results.score);
    });
});
