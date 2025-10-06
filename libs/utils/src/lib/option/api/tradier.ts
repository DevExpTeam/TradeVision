import {
    OptionLegDetails,
    TradierExpirationResponse,
    TradierOptionChainRecord,
    TradierOptionChainResponse,
    TradierStrikesResponse
} from '@optionswatch/common';
import { checkEnvConfig } from '../../common';
import { callApi } from '../../request';
import { BaseOptionsApi } from './common';
import { OptionKeyFields } from '../single';

export class TradierOptionsApi extends BaseOptionsApi {
    apiKey: string;

    constructor(redis: any, realtime: boolean, envConfig: { [key: string]: any }) {
        super(redis, realtime);
        this.apiKey = checkEnvConfig(envConfig, [{ key: 'tradierApiKey', type: 'string' }]).tradierApiKey;
    }

    convertTicker(ticker: string) {
        return ticker.replace('.', '/');
    }

    parseTradierOptionRecord(record: TradierOptionChainRecord): OptionLegDetails {
        return {
            ticker: record.underlying,
            expirDate: record.expiration_date,
            contractType: record.option_type === 'call' ? 'C' : 'P',
            strike: record.strike,
            volume: record.volume ?? 0,
            last: record.last,
            openInterest: record.open_interest ?? 0,
            bidPrice: record.bid ?? 0,
            askPrice: record.ask ?? 0,
            delta: record.greeks?.delta,
            gamma: record.greeks?.gamma,
            theta: record.greeks?.theta,
            vega: record.greeks?.vega,
            rho: record.greeks?.rho,
            phi: record.greeks?.phi,
            iv: record.greeks?.mid_iv
        };
    }

    async getSingleOption(args: OptionKeyFields): Promise<OptionLegDetails> {
        throw new Error('Method not implemented.');
    }

    async getChain(ticker: string, expirationDate: string) {
        const response = await callApi<TradierOptionChainResponse>({
            url: `https://api.tradier.com/v1/markets/options/chains?symbol=${this.convertTicker(
                ticker
            )}&expiration=${expirationDate}&greeks=false`,
            bearerToken: this.apiKey,
            requireAuth: true
        });
        const payload = response.data;
        const results = payload?.options?.option ?? [];
        if (results.length === 0) {
            throw new Error(`Expiration date ${expirationDate} not found !`);
        }
        return results.map(this.parseTradierOptionRecord);
    }

    async getExpirationDates(ticker: string) {
        const response = await callApi<TradierExpirationResponse>({
            url: `https://api.tradier.com/v1/markets/options/expirations?symbol=${this.convertTicker(
                ticker
            )}&includeAllRoots=true&strikes=false`,
            bearerToken: this.apiKey,
            requireAuth: true
        });
        const payload = response.data;
        const datesArray =
            typeof payload!.expirations.date === 'string' ? [payload!.expirations.date] : payload!.expirations.date;
        return datesArray;
    }

    async getStrikes(ticker: string, expirationDate: string) {
        const response = await callApi<TradierStrikesResponse>({
            url: `https://api.tradier.com/v1/markets/options/strikes?symbol=${this.convertTicker(
                ticker
            )}&expiration=${expirationDate}`,
            bearerToken: this.apiKey,
            requireAuth: true
        });
        const payload = response.data;
        return payload!.strikes.strike ?? [];
    }
}
