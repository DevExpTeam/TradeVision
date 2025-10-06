import {
    IntrinioDelayedChainRecord,
    IntrinioDelayedChainResponse,
    IntrinioRealTimeChainRecord,
    IntrinioRealTimeChainResponse,
    OptionLegDetails
} from '@optionswatch/common';
import * as intrinioSDK from 'intrinio-sdk';
import Redis from 'ioredis';
import intersection from 'lodash/intersection';
import { checkEnvConfig } from '../../common';
import { OptionKeyFields } from '../single';
import { BaseOptionsApi } from './common';
import { isNull } from 'lodash';

export class IntrinioOptionsApi extends BaseOptionsApi {
    client: any;

    constructor(redis: Redis, realtime: boolean, envConfig: { [key: string]: any }) {
        super(redis, realtime);
        this.client = this.getIntrinioClient(envConfig);
    }

    async getSingleOption(args: OptionKeyFields): Promise<OptionLegDetails> {
        const { ticker, expirationDate, callOrPut, strike } = args;
        const isDelayedExclusion = ['SPX', 'SPY', 'VIX'].includes(ticker);
        const mappedTicker = this.mapTicker(ticker);
        if (this.realtime || isDelayedExclusion) {
            const data = (await this.client.getOptionsChainRealtime(mappedTicker, expirationDate, {
                type: callOrPut,
                strike: strike
            })) as IntrinioRealTimeChainResponse;
            if (!data || !data?.chain) {
                throw new Error(`INTRINIO SINGLE CHAIN REALT TIME failed for ${ticker}`);
            }
            const optionArray = data.chain.map((record) => this.parseRealTimeRecord(record, expirationDate));
            return optionArray[0];
        }
        const data = (await this.client.getOptionsChainEod(mappedTicker, expirationDate, {
            type: callOrPut,
            // just using the `strike` throws errors; this is a workaround
            strikeGreaterThan: strike - 0.01,
            strikeLessThan: strike + 0.01
        })) as IntrinioDelayedChainResponse;
        if (!data || !data?.chain) {
            throw new Error(`INTRINIO SINGLE CHAIN DELAYED failed for ${ticker}`);
        }
        const optionArray = data.chain.map((record) => this.parseDelayedRecord(record, expirationDate));
        return optionArray[0];
    }

    async getChain(ticker: string, expirationDate: string, reduced?: boolean) {
        const isDelayedExclusion = ['SPX', 'SPY', 'VIX'].includes(ticker);
        const mappedTicker = this.mapTicker(ticker);
        const options = reduced ? { type: 'call', open_interest_greater_than: 1 } : {};
        if (this.realtime || isDelayedExclusion) {
            const data = (await this.client.getOptionsChainRealtime(
                mappedTicker,
                expirationDate,
                options
            )) as IntrinioRealTimeChainResponse;
            if (!data || !data?.chain) {
                throw new Error(`getIntrinioChain REALT TIME failed for ${ticker}`);
            }
            return data.chain.map((record) => this.parseRealTimeRecord(record, expirationDate));
        }
        // DELAYED
        const data = (await this.client.getOptionsChainEod(
            mappedTicker,
            expirationDate,
            options
        )) as IntrinioDelayedChainResponse;
        if (!data || !data?.chain) {
            throw new Error(`getIntrinioChain DELAYED failed for ${ticker}`);
        }
        return data.chain.map((record) => this.parseDelayedRecord(record, expirationDate));
    }

    async getStrikes(ticker: string, expirationDate: string) {
        const chain = await this.getChain(ticker, expirationDate);
        const callStrikes = chain.filter((x) => x.contractType == 'C').map((record) => record.strike);
        const putStrikes = chain.filter((x) => x.contractType == 'P').map((record) => record.strike);
        return intersection(callStrikes, putStrikes);
    }

    async getExpirationDates(ticker: string) {
        const mappedTicker = this.mapTicker(ticker);
        const expirationDatesResponse = await this.client.getOptionExpirationsRealtime(mappedTicker, {});
        const expirations = expirationDatesResponse.expirations as string[];
        if (expirations.length == 0) throw new Error(`getIntrinioExpirationDates failed for ${ticker}`);

        const BATCH_SIZE = 5;
        const validExpirations: string[] = [];

        for (let i = 0; i < expirations.length; i += BATCH_SIZE) {
            const batchExpirations = expirations.slice(i, i + BATCH_SIZE);
            const chainPromises = batchExpirations.map(async (expiration) => {
                try {
                    const chain = await this.getChain(ticker, expiration, true);
                    return chain.length > 0 ? expiration : null;
                } catch (error) {
                    return null;
                }
            });

            const results = await Promise.all(chainPromises);
            const filteredResults = results.filter((x) => !isNull(x)) as string[];
            validExpirations.push(...filteredResults);
        }

        return validExpirations;
    }

    getIntrinioClient(envConfig: { [key: string]: any }) {
        const checkedEnvConfig = checkEnvConfig(envConfig, [{ key: 'intrinioApiKey', type: 'string' }]) as {
            intrinioApiKey: string;
        };
        const intrinioApiKey = checkedEnvConfig.intrinioApiKey;
        intrinioSDK.ApiClient.instance.authentications['ApiKeyAuth'].apiKey = intrinioApiKey;
        intrinioSDK.ApiClient.instance.enableRetries = true;
        return new intrinioSDK.OptionsApi();
    }

    mapTicker(ticker: string) {
        const tickerMapping = { SPX: 'SPXW' };
        return tickerMapping[ticker] ?? ticker;
    }
    parseRealTimeRecord(record: IntrinioRealTimeChainRecord, expirationDate: string): OptionLegDetails {
        const { ticker, strike } = record.option;
        const { volume, ask, bid, open_interest } = record.price;
        const { implied_volatility, delta, gamma, theta, vega } = record.stats;
        return {
            ticker,
            expirDate: expirationDate,
            contractType: record.option.type == 'call' ? 'C' : 'P',
            strike,
            volume: volume ?? 0,
            openInterest: open_interest ?? 0,
            bidPrice: bid ?? 0,
            askPrice: ask ?? 0,
            delta: delta ?? 0,
            gamma: gamma ?? 0,
            theta: theta ?? 0,
            vega: vega ?? 0,
            iv: implied_volatility ?? 0
        };
    }

    parseDelayedRecord(record: IntrinioDelayedChainRecord, expirationDate: string): OptionLegDetails {
        const { ticker, strike } = record.option;
        const { volume, open_interest, close_ask, close_bid, delta, gamma, implied_volatility, theta, vega } =
            record.prices;
        return {
            ticker,
            expirDate: expirationDate,
            contractType: record.option.type == 'call' ? 'C' : 'P',
            strike,
            volume: volume ?? 0,
            openInterest: open_interest ?? 0,
            bidPrice: close_bid ?? 0,
            askPrice: close_ask ?? 0,
            delta: delta ?? 0,
            gamma: gamma ?? 0,
            theta: theta ?? 0,
            vega: vega ?? 0,
            iv: implied_volatility ?? 0
        };
    }
}
