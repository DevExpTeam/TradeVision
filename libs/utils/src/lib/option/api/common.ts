import {
    CHAIN_REDIS_KEY,
    EXPIRATION_DATES_REDIS_KEY,
    OptionLegDetails,
    OptionLegDetailsMap,
    OptionsChainDataResponse,
    STRIKES_REDIS_KEY
} from '@optionswatch/common';
import Redis from 'ioredis';
import { convertEpochToDateString, redisGet, redisSet } from '../../common';
import { getIsAfterTradingHours } from '../../stock';
import { OptionKeyFields } from '../single';

export abstract class BaseOptionsApi {
    redis: Redis;
    realtime: boolean;
    chainCacheSeconds: number;
    otherCacheSeconds: number;
    suffix: string;

    constructor(redis: Redis, realtime: boolean) {
        this.redis = redis;
        this.realtime = realtime;
        this.chainCacheSeconds = this.realtime ? 10 : 10 * 60;
        this.otherCacheSeconds = this.realtime ? 30 * 60 : 2 * 60 * 60;
        this.suffix = this.realtime ? 'live' : 'delay';
    }

    abstract getSingleOption(args: OptionKeyFields): Promise<OptionLegDetails | null>;

    abstract getChain(
        ticker: string,
        expirationDate: string,
        realtime?: boolean,
        strikeRange?: [number, number],
        reduced?: boolean
    ): Promise<Array<OptionLegDetails>>;
    abstract getExpirationDates(ticker: string): Promise<Array<string>>;
    abstract getStrikes(ticker: string, expirationDate: string): Promise<Array<number>>;

    async getOptionArray(keyFieldArr: Array<OptionKeyFields>): Promise<Array<OptionLegDetails>> {
        const promiseArr: Promise<any>[] = [];
        for (const keyField of keyFieldArr) {
            promiseArr.push(this.getSingleOption(keyField));
        }
        return Promise.all(promiseArr);
    }

    async getCachedChain(ticker: string, expirationDate: string): Promise<OptionsChainDataResponse> {
        const redisKey = CHAIN_REDIS_KEY(ticker, expirationDate, this.suffix);
        const cachedData = await redisGet<OptionsChainDataResponse>(this.redis, redisKey, true);
        if (cachedData) return cachedData;
        const data = await this.getChain(ticker, expirationDate);
        if (data && data.length > 0) {
            const optionsChain: OptionsChainDataResponse = getOptionObj(data);
            await redisSet(this.redis, redisKey, optionsChain, {
                ex: this.chainCacheSeconds,
                asJson: true
            });
            return optionsChain;
        }
        throw new Error(`No options chain found for ${ticker} on ${expirationDate}`);
    }

    async getCachedExpirationDates(ticker: string): Promise<Array<string>> {
        const redisKey = EXPIRATION_DATES_REDIS_KEY(ticker, this.suffix);
        const cachedData = await redisGet<Array<string>>(this.redis, redisKey, true);
        let expirationDates: string[] = [];
        let fromCache = false;
        if (cachedData) {
            expirationDates = cachedData;
            fromCache = true;
        } else {
            expirationDates = await this.getExpirationDates(ticker);
        }
        if (expirationDates.length > 0) {
            const todayNyc = convertEpochToDateString({ slashOrDash: 'dash' });
            const isAfterTrading = getIsAfterTradingHours();
            const filteredExpirationDates = expirationDates
                .filter((date) => {
                    if (date > todayNyc) return true;
                    if (date < todayNyc) return false;
                    // if aftertrading we want to exclude today's expiration date (hence false)
                    return !isAfterTrading;
                })
                .sort();
            if (!fromCache) {
                await redisSet(this.redis, redisKey, filteredExpirationDates, {
                    ex: this.otherCacheSeconds,
                    asJson: true
                });
            }
            return filteredExpirationDates;
        }
        throw new Error(`No expiration dates found for ${ticker}`);
    }

    async getCachedStrikes(ticker: string, expirationDate: string): Promise<Array<number>> {
        const redisKey = await STRIKES_REDIS_KEY(ticker, expirationDate, this.suffix);
        const cachedData = await redisGet<Array<number>>(this.redis, redisKey, true);
        if (cachedData) return cachedData;
        const strikes = await this.getStrikes(ticker, expirationDate);
        const sortedStrikes = strikes.sort((a, b) => a - b);
        if (sortedStrikes && sortedStrikes.length > 0) {
            await redisSet(this.redis, redisKey, sortedStrikes, {
                ex: this.otherCacheSeconds,
                asJson: true
            });
            return sortedStrikes;
        }
        throw new Error(`No strikes found for ${ticker} on ${expirationDate}`);
    }

    async getLatestOptionsPrices(
        contracts: OptionKeyFields[]
    ): Promise<{ symbol: string; lastPrice: number }[] | undefined> {
        try {
            const responses = await Promise.all(
                contracts.map(async (contract) => {
                    try {
                        const result = await this.getSingleOption(contract);
                        if (!result || result.bidPrice == undefined || result.askPrice == undefined) return null;
                        return {
                            symbol: `${result.ticker} ${result.expirDate} ${result.strike} ${result.contractType}`,
                            lastPrice: (result.bidPrice + result.askPrice) / 2
                        };
                    } catch (e) {
                        return null;
                    }
                })
            );
            return responses.filter((row) => row !== null) as { symbol: string; lastPrice: number }[];
        } catch (e) {
            console.error('REALTIME getLatestOptionsPrices: failed', e);
        }
    }
}

export function getOptionObj(optionsArray: Array<OptionLegDetails>) {
    const puts: OptionLegDetailsMap = {};
    const calls: OptionLegDetailsMap = {};

    for (const option of optionsArray) {
        const { strike } = option;
        const strikeString = strike.toFixed(2);
        if (option.contractType === 'P') {
            puts[strikeString] = option;
        } else {
            calls[strikeString] = option;
        }
    }
    return { puts, calls };
}
