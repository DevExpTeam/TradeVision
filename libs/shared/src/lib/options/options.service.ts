import { RedisService } from '@liaoliaots/nestjs-redis';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
    GEX_REDIS_KEY,
    GexKeyPoints,
    INTEREST_RATE_REDIS_KEY,
    OptionLegDetails,
    SortDir,
    SupportResistanceItem,
    UnusualTradeCol
} from '@optionswatch/common';
import { ScreenerEntity, SupportResistanceHistoryEntity, UnusualTradeEntity } from '@optionswatch/entities';
import {
    DelayedOptionsApi,
    NYSEMarket,
    OptionKeyFields,
    RealTimeOptionsApi,
    convertEpochToDateString,
    getDatesTillToday,
    getInterestRate,
    getPaginationSort,
    redisGet,
    redisSet,
    shiftDateString
} from '@optionswatch/utils';
import * as CometdNodejsClient from 'cometd-nodejs-client';
import Redis from 'ioredis';
import { In, IsNull, Not, Repository } from 'typeorm';
import { config } from '../configurations';
import { SingleOptionsQuery, UnusualTradeQuery } from '../dto';
import { combineQueries, decodeQuery } from '../query';
import { StocksService } from '../stocks';
import { isNil } from 'lodash';

CometdNodejsClient.adapt();

const envConfig = config();

@Injectable()
export class OptionsService {
    private readonly redis: Redis;

    constructor(
        private readonly redisService: RedisService,
        private readonly stocksService: StocksService,
        @InjectRepository(UnusualTradeEntity)
        private unusualTradeRepository: Repository<UnusualTradeEntity>,
        @InjectRepository(SupportResistanceHistoryEntity)
        private supportResistanceHistoryRepository: Repository<SupportResistanceHistoryEntity>,
        @InjectRepository(ScreenerEntity)
        private screenerRepository: Repository<ScreenerEntity>
    ) {
        this.redis = this.redisService.getClient();
    }

    async getGex(ticker: string) {
        const redisKey = GEX_REDIS_KEY(ticker);
        const payload = await redisGet<GexKeyPoints>(this.redis, redisKey);
        if (isNil(payload)) return {};
        return payload;
    }

    async saveSupportResistanceBulk(records: Array<SupportResistanceItem>) {
        await this.supportResistanceHistoryRepository.save(records, { chunk: 1000 });
        const screenerPartialRecords = records.map((x) => ({
            symbol: x.symbol,
            support: x.callWall,
            resistance: x.putWall,
            support_last_updated: x.lastUpdated
        }));
        await this.screenerRepository.save(screenerPartialRecords, { chunk: 1000 });
    }

    async getSupportHistory(symbol: string) {
        return await this.supportResistanceHistoryRepository.find({ where: { 
                symbol,
                pws: Not(IsNull()),
                cws: Not(IsNull()) 
        }, order: { date: 'ASC' } });
    }

    async getInterestRate() {
        const cachedData = await redisGet<{ interestRate: number }>(this.redis, INTEREST_RATE_REDIS_KEY);
        if (cachedData) {
            return cachedData;
        }
        const interestRate = await getInterestRate(envConfig);
        await redisSet(this.redis, INTEREST_RATE_REDIS_KEY, interestRate, {
            ex: 60 * 60 * 24
        });
        return interestRate;
    }

    async getUnusalTrades(args: UnusualTradeQuery) {
        const { q, limit, offset, sort, direction, exclude_earnings, exclude_etf, last_trading_date } = args;
        const order = getPaginationSort({
            sort,
            direction,
            defaultSort: UnusualTradeCol.TS,
            defaultDirection: SortDir.DESC
        });
        const fourDaysAgo = convertEpochToDateString({
            shift: -4 * 24 * 60 * 60,
            slashOrDash: 'dash'
        });
        const lastTradingDate = last_trading_date ? last_trading_date : fourDaysAgo;

        const queryDates = getDatesTillToday(shiftDateString(lastTradingDate, -3));
        const lastTradingDateQuery = { [UnusualTradeCol.DATE]: In(queryDates) };

        let tickersToExclude = exclude_earnings
            ? (await this.stocksService.getUpcomingEarnings()).map((x) => x.ticker)
            : [];

        if (exclude_etf) {
            // NOTE: hardcode these values for now and comment previous logic

            // const etfSymbols = await this.screenerService.getEtfIndexTicker();
            // tickersToExclude = [...tickersToExclude];
            const mainIndexTickers = ['SPX', 'SPY', 'VIX', 'QQQ', 'IWM'];
            tickersToExclude = [...tickersToExclude, ...mainIndexTickers];
        }
        const tickersToExcludeQuery = tickersToExclude.length
            ? { [UnusualTradeCol.TICKER]: Not(In(tickersToExclude)) }
            : {};

        const userDefinedQuery = q ? decodeQuery(q) : {};
        const ormQuery = combineQueries([lastTradingDateQuery, tickersToExcludeQuery, userDefinedQuery]);
        const [recordArr, totalCount] = await this.unusualTradeRepository.findAndCount({
            where: ormQuery,
            order,
            take: limit ?? 10,
            skip: offset ?? 0
        });
        const finalRecordArr = recordArr.map((record) => ({
            ts: record.ts,
            ticker: record.ticker,
            contract: record.contract,
            expiration: record.expiration,
            strike: record.strike,
            last_price: record.last_price,
            sentiment: record.sentiment,
            otm: record.otm,
            pop: record.pop,
            premium: record.premium,
            less_than_million: record.less_than_million,
            size: record.size,
            relative_size: record.relative_size,
            is_put: record.is_put,
            is_buy: record.is_buy
        }));
        return { data: finalRecordArr, total: totalCount };
    }

    async getLatestOptionsPrices(contracts: SingleOptionsQuery[]) {
        const hoursTillOpen = new NYSEMarket().timeTillOpen();
        const isAwkwardPeriodBeforeOpen = hoursTillOpen > 0 && hoursTillOpen <= 3;
        if (isAwkwardPeriodBeforeOpen) {
            return await new DelayedOptionsApi(this.redis, envConfig).getLatestOptionsPrices(contracts);
        }
        return await new RealTimeOptionsApi(this.redis, envConfig).getLatestOptionsPrices(contracts);
    }

    async getOptionsStrikes(args: { ticker: string; expirationDate: string }) {
        const { ticker, expirationDate } = args;
        const open = new NYSEMarket().isOpen();
        if (!open) {
            return await new DelayedOptionsApi(this.redis, envConfig).getCachedStrikes(ticker, expirationDate);
        }
        return await new RealTimeOptionsApi(this.redis, envConfig).getCachedStrikes(ticker, expirationDate);
    }

    async getOptionArray(keyFieldArr: Array<OptionKeyFields>): Promise<Array<OptionLegDetails>> {
        return await new RealTimeOptionsApi(this.redis, envConfig).getOptionArray(keyFieldArr);
    }

    async getGeneralOptionsChain(args: { ticker: string; expirationDate: string }) {
        const { ticker, expirationDate } = args;
        const hoursTillOpen = new NYSEMarket().timeTillOpen();
        const isAwkwardPeriodBeforeOpen = hoursTillOpen > 0 && hoursTillOpen <= 8;
        if (isAwkwardPeriodBeforeOpen) {
            return await new DelayedOptionsApi(this.redis, envConfig).getCachedChain(ticker, expirationDate);
        }
        return await new RealTimeOptionsApi(this.redis, envConfig).getCachedChain(ticker, expirationDate);
    }

    async getDelayedOptionsChain(args: { ticker: string; expirationDate: string }) {
        const { ticker, expirationDate } = args;
        return await new DelayedOptionsApi(this.redis, envConfig).getCachedChain(ticker, expirationDate);
    }

    async getOptionsExpirationsDates(ticker: string) {
        const open = new NYSEMarket().isOpen();
        if (!open) {
            return await new DelayedOptionsApi(this.redis, envConfig).getCachedExpirationDates(ticker);
        }
        return await new RealTimeOptionsApi(this.redis, envConfig).getCachedExpirationDates(ticker);
    }
}
