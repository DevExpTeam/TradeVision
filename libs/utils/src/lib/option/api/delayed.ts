import { OptionLegDetails } from '@optionswatch/common';
import isNil from 'lodash/isNil';
import { applyTimeout } from '../../common';
import { OptionKeyFields } from '../single';
import { BaseOptionsApi, getOptionObj } from './common';
import { IntrinioOptionsApi } from './intrinio';
import { PolygonOptionsApi } from './polygon';
import { TradierOptionsApi } from './tradier';

export class DelayedOptionsApi extends BaseOptionsApi {
    intrinioInstance: IntrinioOptionsApi;
    polygonInstance: PolygonOptionsApi;
    tradierInstance: TradierOptionsApi;

    constructor(redis: any, envConfig: { [key: string]: any }) {
        const realtime = false; // realtime = false
        super(redis, realtime);
        this.intrinioInstance = new IntrinioOptionsApi(redis, realtime, envConfig);
        this.polygonInstance = new PolygonOptionsApi(redis, realtime, envConfig);
        this.tradierInstance = new TradierOptionsApi(redis, realtime, envConfig);
    }

    async getSingleOption(args: OptionKeyFields): Promise<OptionLegDetails> {
        try {
            return await applyTimeout(() => this.intrinioInstance.getSingleOption(args), 5);
        } catch (e) {
            try {
                console.error(`REALTIME getSingleOption: Intrinio failed [${args.ticker}] ${e}`);
                return await applyTimeout(() => this.polygonInstance.getSingleOption(args), 5);
            } catch (e) {
                console.error(`REALTIME getSingleOption: Intrinio failed [${args.ticker}] ${e}`);
                return await applyTimeout(() => this.tradierInstance.getSingleOption(args), 5);
            }
        }
    }

    isValidPolygonChain(polygonChain: Array<OptionLegDetails>) {
        if (polygonChain.length == 0) return false;
        const pricePopulated = polygonChain.some((record) => record.askPrice || record.bidPrice);
        const volumePopulated = polygonChain.some((record) => record.volume && record.volume > 0);
        return pricePopulated && volumePopulated;
    }

    combinePolygonTradierChains(polygonChain: Array<OptionLegDetails>, tradierChain?: Array<OptionLegDetails>) {
        if (isNil(tradierChain)) return polygonChain;
        const { puts: polygonPuts, calls: polygonCalls } = getOptionObj(polygonChain);
        const { puts: tradierPuts, calls: tradierCalls } = getOptionObj(tradierChain);
        const combinedChain: Array<OptionLegDetails> = [];
        for (const [strike, record] of Object.entries(tradierPuts)) {
            if (isNil(polygonPuts[strike])) {
                combinedChain.push(record);
            }
            record.askPrice = record.askPrice || polygonPuts[strike].askPrice;
            record.bidPrice = record.bidPrice || polygonPuts[strike].bidPrice;
            record.openInterest = record.openInterest || polygonPuts[strike].openInterest;
            record.volume = record.volume || polygonPuts[strike].volume;
            combinedChain.push(record);
        }
        for (const [strike, record] of Object.entries(tradierCalls)) {
            if (isNil(polygonCalls[strike])) {
                combinedChain.push(record);
            }
            record.askPrice = record.askPrice || polygonCalls[strike].askPrice;
            record.bidPrice = record.bidPrice || polygonCalls[strike].bidPrice;
            record.openInterest = record.openInterest || polygonCalls[strike].openInterest;
            record.volume = record.volume || polygonCalls[strike].volume;
            combinedChain.push(record);
        }
        return combinedChain;
    }

    async getChain(ticker: string, expirationDate: string): Promise<OptionLegDetails[]> {
        try {
            return await applyTimeout(() => this.intrinioInstance.getChain(ticker, expirationDate), 5);
        } catch (e) {
            try {
                console.error(`DEALYED getChain: Polygon + Tradier failed: [${ticker}] ${e}`);
                const polygonChain = await applyTimeout(() => this.polygonInstance.getChain(ticker, expirationDate), 5);
                const isValid = this.isValidPolygonChain(polygonChain);
                if (!isValid) {
                    const tradierChain = await applyTimeout(
                        () => this.tradierInstance.getChain(ticker, expirationDate),
                        5
                    );
                    return this.combinePolygonTradierChains(polygonChain, tradierChain);
                }
                return polygonChain;
            } catch (e) {
                console.error(`DEALYED getChain: Intrinio failed: [${ticker}] ${e}`);
                return await applyTimeout(() => this.polygonInstance.getChain(ticker, expirationDate), 5);
            }
        }
    }

    async getExpirationDates(ticker: string): Promise<string[]> {
        try {
            return await applyTimeout(() => this.intrinioInstance.getExpirationDates(ticker), 5);
        } catch (e) {
            try {
                console.error(`DEALYED getExpirationDates Polygon failed [${ticker}] ${e}`);
                return await applyTimeout(() => this.polygonInstance.getExpirationDates(ticker), 5);
            } catch (e) {
                console.error(`DEALYED getExpirationDates: Intrinio failed [${ticker}] ${e}`);
                return await applyTimeout(() => this.tradierInstance.getExpirationDates(ticker), 5);
            }
        }
    }

    async getStrikes(ticker: string, expirationDate: string): Promise<number[]> {
        try {
            return await applyTimeout(() => this.intrinioInstance.getStrikes(ticker, expirationDate), 5);
        } catch (e) {
            try {
                console.error(`DEALYED getStrikes Polygon failed: [${ticker}] ${e}`);
                return await applyTimeout(() => this.polygonInstance.getStrikes(ticker, expirationDate), 5);
            } catch (e) {
                console.error(`DEALYED getStrikes: Intrinio failed: [${ticker}] ${e}`);
                return await applyTimeout(() => this.tradierInstance.getStrikes(ticker, expirationDate), 5);
            }
        }
    }
}
