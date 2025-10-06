import { OptionLegDetails } from '@optionswatch/common';
import { applyTimeout } from '../../common';
import { OptionKeyFields } from '../single';
import { BaseOptionsApi } from './common';
import { IntrinioOptionsApi } from './intrinio';
import { PolygonOptionsApi } from './polygon';
import { TradierOptionsApi } from './tradier';

export class RealTimeOptionsApi extends BaseOptionsApi {
    intrinioInstance: IntrinioOptionsApi;
    polygonInstance: PolygonOptionsApi;
    tradierInstance: TradierOptionsApi;

    constructor(redis: any, envConfig: { [key: string]: any }) {
        const realtime = true;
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
                console.error(
                    `${this.realtime ? 'REALTIME' : 'DELAYED'} getSingleOption: Intrinio failed [${args.ticker}] ${e}`
                );
                return await applyTimeout(() => this.polygonInstance.getSingleOption(args), 5);
            } catch (e) {
                console.error(
                    `${this.realtime ? 'REALTIME' : 'DELAYED'} getSingleOption: Polygon failed [${args.ticker}] ${e}`
                );
                return await applyTimeout(() => this.tradierInstance.getSingleOption(args), 5);
            }
        }
    }

    async getChain(ticker: string, expirationDate: string): Promise<OptionLegDetails[]> {
        try {
            return await applyTimeout(() => this.intrinioInstance.getChain(ticker, expirationDate), 5);
        } catch (e) {
            try {
                console.error(`REALTIME getChain: Polygon failed [${ticker}] ${e}`);
                return await applyTimeout(() => this.polygonInstance.getChain(ticker, expirationDate), 5);
            } catch (e) {
                console.error(`REALTIME getChain: Intrinio failed [${ticker}] ${e}`);
                return await applyTimeout(() => this.tradierInstance.getChain(ticker, expirationDate), 5);
            }
        }
    }

    async getExpirationDates(ticker: string): Promise<string[]> {
        try {
            return await applyTimeout(() => this.intrinioInstance.getExpirationDates(ticker), 5);
        } catch (e) {
            try {
                console.error(`REALTIME getExpirationDates: Polygon failed: [${ticker}] ${e}`);
                return await applyTimeout(() => this.polygonInstance.getExpirationDates(ticker), 5);
            } catch (e) {
                console.error(`REALTIME getExpirationDates: Intrinio failed [${ticker}] ${e}`);
                return await applyTimeout(() => this.tradierInstance.getExpirationDates(ticker), 5);
            }
        }
    }

    async getStrikes(ticker: string, expirationDate: string): Promise<number[]> {
        try {
            return await applyTimeout(() => this.intrinioInstance.getStrikes(ticker, expirationDate), 5);
        } catch (e) {
            try {
                console.error(`REALTIME getStrikes: Polygon failed: [${ticker}] ${e}`);
                return await applyTimeout(() => this.polygonInstance.getStrikes(ticker, expirationDate), 5);
            } catch (e) {
                console.error(`REALTIME getStrikes: Intrinio failed: [${ticker}] ${e}`);
                return await applyTimeout(() => this.tradierInstance.getStrikes(ticker, expirationDate), 5);
            }
        }
    }
}
