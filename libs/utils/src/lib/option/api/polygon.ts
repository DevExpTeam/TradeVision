import { OptionLegDetails } from '@optionswatch/common';
import { IOptionsSnapshotChain, IRestClient, restClient } from '@polygon.io/client-js';
import Redis from 'ioredis';
import isNil from 'lodash/isNil';
import { checkEnvConfig, convertEpochToDateString, roundTo } from '../../common';
import { getIsAfterTradingHours } from '../../stock';
import { OptionKeyFields } from '../single';
import { BaseOptionsApi } from './common';

export class PolygonOptionsApi extends BaseOptionsApi {
    client: IRestClient;

    constructor(redis: Redis, realtime: boolean, envConfig: { [key: string]: any }) {
        super(redis, realtime);
        const checkedEnvConfig = checkEnvConfig(envConfig, [{ key: 'polygonApiKey', type: 'string' }]) as {
            polygonApiKey: string;
        };
        this.client = restClient(checkedEnvConfig.polygonApiKey, 'https://api.polygon.io', {
            trace: false,
            pagination: false
        });
    }

    // @ts-ignore
    parsePolygonOptionRecord(record: IOptionsSnapshotChain['results'][0]): OptionLegDetails {
        return {
            ticker: record?.underlying_asset.ticker,
            expirDate: record?.details.expiration_date,
            contractType: record?.details.contract_type == 'call' ? 'C' : 'P',
            strike: record?.details.strike_price,
            volume: record?.day.volume ?? 0,
            openInterest: record?.open_interest ?? 0,
            bidPrice: record?.last_quote.bid ?? 0,
            askPrice: record?.last_quote.ask ?? 0,
            delta: record?.greeks?.delta ?? 0,
            gamma: record?.greeks?.gamma ?? 0,
            theta: record?.greeks?.theta ?? 0,
            vega: record?.greeks?.vega ?? 0,
            iv: record?.implied_volatility ?? 0,
            underlyingPrice: record?.underlying_asset?.price
        };
    }

    async getLatestOptionPrice(ticker: string): Promise<{ [key: string]: { lastPrice: number } } | null> {
        if (!ticker) {
            return null;
        }
        try {
            const response = await this.client.options.quotes(ticker, { limit: 50 });
            if (!response.results) return null;

            // sometimes polygon returns quotes that have bp + ap of 0, so get the first which isnt 0 if it exists
            const value =
                response.results.find((result) => result.bid_price !== 0 && result.ask_price !== 0) ??
                response.results[0];

            return {
                [ticker]: {
                    lastPrice: roundTo((value.bid_price + value.ask_price) / 2, 2)
                }
            };
        } catch (e) {
            return null;
        }
    }

    async getSingleOption(args: OptionKeyFields): Promise<OptionLegDetails> {
        const { ticker, expirationDate, callOrPut, strike } = args;
        const data = await this.client.options.snapshotOptionChain(ticker, {
            strike_price: strike,
            contract_type: callOrPut,
            expiration_date: expirationDate
        });
        if (!data || !data?.results) {
            throw new Error(`getPolygonSingleOption call failed for ${args.ticker}`);
        }
        if (data.results.length === 0) {
            throw new Error(
                `getPolygonSingleOption EMPTY for ${args.ticker} ${args.expirationDate} ${args.callOrPut} ${args.strike}`
            );
        }
        return this.parsePolygonOptionRecord(data.results[0]);
    }

    async getChain(ticker: string, expirationDate: string, _?: boolean, strikeRange?: [number, number]) {
        const [lower, upper] = strikeRange ?? [];
        const baseParam = { expiration_date: expirationDate, limit: 250 };
        const finalParam =
            lower && upper ? { ...baseParam, 'strike_price.lte': upper, 'strike_price.gte': lower } : baseParam;
        const data = await this.client.options.snapshotOptionChain(ticker, finalParam);
        if (!data || !data?.results) {
            throw new Error(`getPolygonPutOrCallOptionChain call failed for ${ticker}`);
        }
        return data.results.map(this.parsePolygonOptionRecord);
    }

    async getExpirationDates(ticker: string) {
        const data = await this.client.reference.optionsContracts({
            underlying_ticker: ticker,
            contract_type: 'call',
            sort: 'strike_price',
            limit: 1000,
            order: 'asc'
        });
        if (!data?.results) {
            throw new Error(`getPolygonOptionsExpirationDates call failed for ${ticker}`);
        }
        const expirationDateSet = new Set<string>();
        for (const record of data.results) {
            const expDate = record?.expiration_date;
            if (expDate) expirationDateSet.add(expDate);
        }
        const todayNyc = convertEpochToDateString({ slashOrDash: 'dash' });
        const isAfterTrading = getIsAfterTradingHours();
        const expirationDates = Array.from(expirationDateSet);
        const filteredExpirationDates = expirationDates
            .filter((date) => {
                if (date > todayNyc) return true;
                if (date < todayNyc) return false;
                // if aftertrading we want to exclude today's expiration date (hence false)
                return !isAfterTrading;
            })
            .sort();
        return filteredExpirationDates;
    }

    async getStrikes(ticker: string, expirationDate: string) {
        const data = await this.client.reference.optionsContracts({
            underlying_ticker: ticker,
            contract_type: 'call',
            expiration_date: expirationDate,
            sort: 'strike_price',
            limit: 1000,
            order: 'asc'
        });
        if (!data?.results) {
            throw new Error(`getPolygonOptionsExpirationDates call failed for ${ticker}`);
        }
        const strikesSet = new Set<number>();
        for (const record of data.results) {
            const strike = record?.strike_price;
            if (!isNil(strike)) strikesSet.add(strike);
        }
        return Array.from(strikesSet);
    }
}
