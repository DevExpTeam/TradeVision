import { RedisService } from '@liaoliaots/nestjs-redis';
import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { CHAIN_REDIS_KEY, OptionLegDetails, OptionsChainDataResponse } from '@optionswatch/common';
import {
    OptionKeyFields,
    composeDxFeedOptions,
    createDxLinkAuthToken,
    getDxFeedExpirationDates,
    getDxFeedOptionContracts,
    getDxFeedOptionDetails,
    getDxFeedStrikes,
    redisGet,
    redisSet
} from '@optionswatch/utils';
import Redis from 'ioredis';
import { config } from '../configurations';

import { DXLinkWebSocketClient } from '@dxfeed/dxlink-api';
import { WebSocket } from 'ws';

// Polyfill for WebSocket
// eslint-disable-next-line @typescript-eslint/no-explicit-any
(global as any)['WebSocket'] = WebSocket;

const envConfig = config();

@Injectable()
export class DxFeedService {
    private readonly redis: Redis;

    private client: DXLinkWebSocketClient;

    constructor(private readonly redisService: RedisService) {
        this.redis = this.redisService.getClient();

        console.log('DXFEED DEBUG - Initializing DXFeed service');

        // DxLink
        if (!this.client) {
            this.client = new DXLinkWebSocketClient();

            this.client.connect('wss://tools.dxfeed.com/dxlink-acetrader');
            const token = createDxLinkAuthToken(config().dxFeedSecret, 'acetrader', 'prod', 'message', 10);
            this.client.setAuthToken(token);
            this.client.addConnectionStateChangeListener((state) => {
                console.log('DXFEED DEBUG - Connection state changed:', state);
                // TODO: throw exception on error
            });
        }
    }

    async getOptionsContracts(ticker: string, expirationDate?: string) {
        const contracts = await getDxFeedOptionContracts({
            ticker,
            expirationDate,
            username: envConfig.dxFeedUserName,
            password: envConfig.dxFeedPassword,
            redis: this.redis
        });
        if (contracts && contracts.length > 0) {
            return contracts;
        }
        throw new BadRequestException(`No contracts found for ${ticker}`);
    }

    async getOptionsExpirationDates(ticker: string) {
        return await getDxFeedExpirationDates({
            redis: this.redis,
            ticker,
            username: envConfig.dxFeedUserName,
            password: envConfig.dxFeedPassword
        });
    }

    async getOptionsStrikes(ticker: string, expirationDate: string) {
        return await getDxFeedStrikes({
            redis: this.redis,
            ticker,
            expirationDate,
            username: envConfig.dxFeedUserName,
            password: envConfig.dxFeedPassword
        });
    }

    async getOptionArray(keyFieldArr: Array<OptionKeyFields>): Promise<Array<OptionLegDetails>> {
        const optionSymbolArr = keyFieldArr.map(composeDxFeedOptions);
        const legArray = await getDxFeedOptionDetails({
            client: this.client,
            eventSymbols: optionSymbolArr
        });

        return legArray;
    }

    async getLatestOptionsPrices(
        keyFieldArr: Array<OptionKeyFields>
    ): Promise<{ symbol: string; lastPrice: number }[] | undefined> {
        const optionSymbolArr = keyFieldArr
            .filter(({ expirationDate }) => {
                const expiration = new Date(expirationDate);
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                return today <= expiration;
            })
            .map(composeDxFeedOptions);
        const details = await getDxFeedOptionDetails({
            client: this.client,
            eventSymbols: optionSymbolArr
        });

        return details.map((detail) => ({
            symbol: `${detail.ticker} ${detail.expirDate} ${detail.strike} ${detail.contractType}`,
            lastPrice: (detail.bidPrice + detail.askPrice) / 2
        }));
    }

    async getOptionsChain(args: { ticker: string; expirationDate: string; isRealTime: boolean }) {
        const totalStartTime = performance.now();
        const { ticker, expirationDate, isRealTime } = args;

        console.log(`DXFEED DEBUG - Getting options chain for ${ticker}, ${expirationDate}`);
        const suffix = isRealTime ? 'realtime' : 'delayed';
        const redisKey = CHAIN_REDIS_KEY(ticker, expirationDate, suffix);

        const cacheStartTime = performance.now();
        const cachedData = await redisGet<OptionsChainDataResponse>(this.redis, redisKey, true);
        const cacheEndTime = performance.now();
        console.log(
            `DXFEED DEBUG - Cache check took ${((cacheEndTime - cacheStartTime) / 1000).toFixed(
                2
            )} seconds. ${ticker}, ${expirationDate}`
        );

        if (cachedData) {
            console.log(`DXFEED DEBUG - Returning cached data. ${ticker}, ${expirationDate}`);
            return cachedData;
        }
        const startTime = performance.now();
        const contractsArr = await this.getOptionsContracts(ticker, expirationDate);
        const contractsEnd = performance.now();
        console.log(
            `DXFEED DEBUG - Fetching contracts took ${((contractsEnd - startTime) / 1000).toFixed(
                2
            )} seconds. ${ticker}, ${expirationDate}`
        );
        console.log(
            `DXFEED DEBUG - Number of contracts to process: ${contractsArr.length}. ${ticker}, ${expirationDate}`
        );

        let optionDetailsArr: OptionLegDetails[] = [];

        try {
            optionDetailsArr = await getDxFeedOptionDetails({
                client: this.client,
                eventSymbols: contractsArr
            });
        } catch (e) {
            console.log(`DXFEED DEBUG - DX_TIMEOUT Error fetching option details. ${ticker}, ${expirationDate}`);
            throw new InternalServerErrorException(`DX_TIMEOUT`);
        }
        const endTime = performance.now();
        console.log(
            `DXFEED DEBUG - Fetching option details took ${((endTime - contractsEnd) / 1000).toFixed(
                2
            )} seconds. ${ticker}, ${expirationDate}`
        );
        console.log(
            `DXFEED DEBUG - Number of details received: ${optionDetailsArr.length}. ${ticker}, ${expirationDate}`
        );

        // Process results
        const processStartTime = performance.now();
        const optionsChain = optionDetailsArr.reduce(
            (acc, cur: OptionLegDetails) => {
                const { contractType, strike } = cur;
                const strikeString = strike.toFixed(2);
                if (contractType === 'P') {
                    acc.puts[strikeString] = cur;
                } else {
                    acc.calls[strikeString] = cur;
                }
                return acc;
            },
            { calls: {}, puts: {} } as OptionsChainDataResponse
        );
        const processEndTime = performance.now();
        console.log(
            `DXFEED DEBUG - Processing results took ${((processEndTime - processStartTime) / 1000).toFixed(
                2
            )} seconds. ${ticker}, ${expirationDate}`
        );

        if (optionsChain && Object.keys(optionsChain).length > 0) {
            // Cache results
            const cacheWriteStartTime = performance.now();
            await redisSet(this.redis, redisKey, optionsChain, {
                ex: isRealTime ? 5 : 15 * 60,
                asJson: true
            });
            const cacheWriteEndTime = performance.now();
            console.log(
                `DXFEED DEBUG - Caching results took ${((cacheWriteEndTime - cacheWriteStartTime) / 1000).toFixed(
                    2
                )} seconds. ${ticker}, ${expirationDate}`
            );

            const totalEndTime = performance.now();
            console.log(
                `DXFEED DEBUG - Total getOptionsChain execution took ${((totalEndTime - totalStartTime) / 1000).toFixed(
                    2
                )} seconds. ${ticker}, ${expirationDate}`
            );

            return optionsChain;
        }
        console.log(`DXFEED DEBUG - No options chain data found. ${ticker}, ${expirationDate}`);
    }
}
