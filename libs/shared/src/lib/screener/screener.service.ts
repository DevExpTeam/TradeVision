import { RedisService } from '@liaoliaots/nestjs-redis';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
    HOMEPAGE_DATA_REDIS_KEY,
    SCREENER_TICKER_NAME_REDIS_KEY,
    ScreenerCol,
    ScreenerDBCol,
    ScreenerRecord,
    ScreenerTickerName,
    SecurityType,
    SortDir,
    TOP_5_TICKERS,
    TRENDSAI_SCREENER_REDIS_KEY,
    TRENDS_AI_EXCLUSION_TICKERS,
    TrendsAiVersion,
    TrendsAlertType,
    TrendsAlertTypeA0,
    mapScreenerColToDBCol
} from '@optionswatch/common';
import {
    JoinWatchlistToScreenerEntity,
    PopularTickerEntity,
    RecentTickerEntity,
    ScreenerEntity,
    TrendsAiPredictions,
    UserEntity
} from '@optionswatch/entities';
import {
    getDateStringXDaysAgo,
    getNowEpoch,
    getPaginationSort,
    mapScreenerRecord,
    redisGet,
    redisSet
} from '@optionswatch/utils';
import Redis from 'ioredis';
import { isNil } from 'lodash';
import 'moment-timezone';
import { And, In, IsNull, LessThanOrEqual, MoreThan, MoreThanOrEqual, Not, Or, Repository } from 'typeorm';
import { config } from '../configurations';
import { ScreenerDataQuery } from '../dto';
import { combineQueries, decodeQuery } from '../query';
import { BreakOutService } from '../breakout';

const envConfig = config();

@Injectable()
export class ScreenerService {
    private readonly redis: Redis;
    constructor(
        private readonly redisService: RedisService,
        private readonly breakOutService: BreakOutService,

        @InjectRepository(UserEntity)
        private userRespository: Repository<UserEntity>,

        @InjectRepository(JoinWatchlistToScreenerEntity)
        private watchlistToScreenerRepository: Repository<JoinWatchlistToScreenerEntity>,

        @InjectRepository(ScreenerEntity)
        private screenerRepository: Repository<ScreenerEntity>,

        @InjectRepository(PopularTickerEntity)
        private popularTickerRepository: Repository<PopularTickerEntity>,

        @InjectRepository(RecentTickerEntity)
        private recentTickerRepository: Repository<RecentTickerEntity>,

        @InjectRepository(TrendsAiPredictions)
        private trendsAiPredictionsRepository: Repository<TrendsAiPredictions>
    ) {
        this.redis = this.redisService.getClient();
    }

    async getScreenerTickerName(): Promise<{
        rows: Array<ScreenerTickerName>;
    }> {
        const ormQuery = {};
        if (envConfig.nodeEnv == 'production') {
            ormQuery['last_updated_date_epoch'] = MoreThan(getNowEpoch(-10 * 3600, true));
        }
        const cachedData = await redisGet<{ rows: Array<ScreenerTickerName> }>(
            this.redis,
            SCREENER_TICKER_NAME_REDIS_KEY
        );
        if (cachedData) {
            return cachedData;
        }
        const data = await this.screenerRepository.find(ormQuery);
        const rows = data
            .map((item) => ({ id: item.symbol, name: item.name, marketCap: item.market_cap }))
            .sort((a, b) => b.marketCap - a.marketCap);
        const screenerTickerNameResponse = { rows };
        await redisSet(this.redis, SCREENER_TICKER_NAME_REDIS_KEY, screenerTickerNameResponse, {
            ex: 5 * 60
        });
        return { rows };
    }

    async getOneScreenerRow(ticker: string): Promise<ScreenerRecord> {
        const ormQuery = { symbol: ticker };
        if (envConfig.nodeEnv == 'production') {
            ormQuery['last_updated_date_epoch'] = MoreThan(getNowEpoch(-10 * 3600, true));
        }
        const data = await this.screenerRepository.findOne({ where: ormQuery });
        if (!data) return null;
        return mapScreenerRecord(data);
    }

    // TODO: DEPRECATE THIS METHOD
    async getHomePageData() {
        const cachedData = await redisGet<{ data: Array<ScreenerRecord> }>(this.redis, HOMEPAGE_DATA_REDIS_KEY);
        if (cachedData) {
            return cachedData;
        }

        const data = await this.screenerRepository.find({
            where: {
                symbol: In(TOP_5_TICKERS),
                security_type: SecurityType.STOCK
            }
        });
        const processedData = data
            .map((item) => {
                return {
                    symbol: item.symbol,
                    name: item.name,
                    stockPriceCurrent: item.stock_price_current,
                    percentChange: item.percent_change,
                    marketCap: item.market_cap,
                    ivPercentile: item.iv_percentile_1_yr
                };
            })
            .sort((a, b) => b.marketCap - a.marketCap);
        await redisSet(this.redis, HOMEPAGE_DATA_REDIS_KEY, { data: processedData }, { ex: 30 });

        return {
            data: processedData
        };
    }

    async getEtfIndexTicker() {
        return (await this.screenerRepository.find({ where: { security_type: SecurityType.ETF } })).map(
            (x) => x.symbol
        );
    }

    async getRecentTickers(userId: string, limit?: number): Promise<Array<ScreenerRecord>> {
        const recentTickers = await this.recentTickerRepository.find({
            where: { user_id: userId, name: Not(IsNull()) },
            order: { last_active: 'DESC' },
            take: limit ?? 10
        });

        const data = await this.screenerRepository.find({
            where: { symbol: In(recentTickers.map((item) => item.ticker)) }
        });

        return data.map((item) => {
            return mapScreenerRecord(item);
        });
    }

    async getPopularTickers(limit?: number) {
        const datePastWeek = getDateStringXDaysAgo(7);
        const limitNum = limit ?? 10;
        const redisKey = `popular_tickers-${datePastWeek}-${limitNum}`;
        const cachedData = await redisGet<Array<{ ticker: string; name: string }>>(this.redis, redisKey);
        if (cachedData) return cachedData;
        const query = this.popularTickerRepository
            .createQueryBuilder('popular_ticker')
            .select('ticker')
            .addSelect('name')
            .where('date >= :date', { date: datePastWeek })
            .andWhere('name IS NOT NULL')
            .groupBy('ticker')
            .addGroupBy('name')
            .orderBy('SUM(count)', 'DESC')
            .limit(limitNum);
        const results = await query.getRawMany();
        const mappedResults = results.map((item) => ({ ticker: item.ticker, name: item.name }));
        await redisSet(this.redis, redisKey, mappedResults, { ex: 1 * 60 * 60 });
        return mappedResults;
    }

    async getWatchlistToColorMap(userId: string) {
        const watchlistIdToColorMap: { [key: string]: string } = {};
        if (userId) {
            const user = await this.userRespository.findOne({
                where: { id: userId },
                relations: ['watchlistsOwned', 'watchlistsOwned.userToWatchlist']
            });
            user.watchlistsOwned.forEach((watchlist) => (watchlistIdToColorMap[watchlist.id] = watchlist.color));
        }
        return watchlistIdToColorMap;
    }

    getScreenerQueryOrder(query: ScreenerDataQuery, selectedAiTrendsTickers?: Array<string>) {
        const { q, sort, direction, exclude_earnings, watchlist_id } = query;
        const order = getPaginationSort({
            sort: mapScreenerColToDBCol(sort as ScreenerCol),
            direction,
            defaultSort: ScreenerDBCol.IV_PERCENTILE,
            defaultDirection: SortDir.DESC
        });
        // TODO: `next_earnings_date_epoch` in screener table is actually days from next earnings
        const earningsQuery = {};
        if (exclude_earnings === 'only') {
            earningsQuery[ScreenerDBCol.NEXT_EARNINGS_EPOCH] = And(LessThanOrEqual(30), Not(IsNull()));
        } else if (exclude_earnings === 'exclude') {
            earningsQuery[ScreenerDBCol.NEXT_EARNINGS_EPOCH] = Or(MoreThanOrEqual(30), IsNull());
        }
        const userDefinedQuery = q ? decodeQuery(q) : {};

        if (!isNil(selectedAiTrendsTickers)) {
            const selectedSymbols = userDefinedQuery[ScreenerCol.ID]?._value as Array<string> | undefined;
            if (!isNil(selectedSymbols)) {
                if (Array.isArray(selectedSymbols)) {
                    const aiTrendsTickerSet = new Set(selectedAiTrendsTickers);
                    const selectedSymbolsSet = new Set(selectedSymbols);
                    userDefinedQuery[ScreenerCol.ID] = In([
                        ...new Set([...aiTrendsTickerSet].filter((i) => selectedSymbolsSet.has(i)))
                    ]);
                }
            } else {
                userDefinedQuery[ScreenerCol.ID] = In(selectedAiTrendsTickers);
            }
        }
        const ormQuery = combineQueries([earningsQuery, userDefinedQuery]);
        for (const key in ormQuery) {
            const mappedCol = mapScreenerColToDBCol(key as ScreenerCol);
            if (!mappedCol) continue;

            ormQuery[mappedCol] = ormQuery[key];
            delete ormQuery[key];
        }

        if (watchlist_id) {
            ormQuery['watchlistToScreeners'] = {
                watchlist: { id: watchlist_id }
            };
        }
        return { order, ormQuery };
    }

    async getTickerToWatchlistMap(symbolArr: Array<string>, watchlistIdToColorMap: { [key: string]: string }) {
        const watchlistIdArr = Object.keys(watchlistIdToColorMap);
        const watchlistSymbolPairArr = await this.watchlistToScreenerRepository.find({
            where: {
                watchlist_id: In(watchlistIdArr),
                screener_id: In(symbolArr)
            }
        });

        const symbolToWatchlistDetails: {
            [key: string]: Array<{ watchlistId: string; color: string }>;
        } = {};
        const symbolWatchlistMap = watchlistSymbolPairArr.reduce((acc, cur) => {
            const watchlistIdColor = {
                watchlistId: cur.watchlist_id,
                color: watchlistIdToColorMap[cur.watchlist_id]
            };
            if (acc[cur.screener_id]) {
                acc[cur.screener_id].push(watchlistIdColor);
            } else {
                acc[cur.screener_id] = [watchlistIdColor];
            }
            return acc;
        }, symbolToWatchlistDetails);
        return symbolWatchlistMap;
    }

    async getTrendsAiPredictions(args: {
        trendsAiVersion: TrendsAiVersion;
        tickerArr?: Array<string>;
        alertTypeList?: Array<TrendsAlertType>;
        filterForPerformance?: boolean;
    }) {
        const { tickerArr, alertTypeList, trendsAiVersion, filterForPerformance } = args;
        if (tickerArr && alertTypeList) {
            throw new Error('[getTrendsAiQuery] tickerArr and alertTypeList cannot be used together');
        }
        if (tickerArr) {
            return await this.trendsAiPredictionsRepository.find({
                where: {
                    symbol: And(In(tickerArr), Not(In(TRENDS_AI_EXCLUSION_TICKERS[trendsAiVersion] ?? []))),
                    version: trendsAiVersion
                },
                select: ['symbol', 'version', 'last_prediction', 'last_prediction_date', 'metadata']
            });
        }
        if (alertTypeList) {
            const redisKey = TRENDSAI_SCREENER_REDIS_KEY(
                trendsAiVersion,
                alertTypeList,
                filterForPerformance ? 't' : 'f'
            );
            const cachedData = await redisGet<Array<TrendsAiPredictions>>(this.redis, redisKey);
            if (cachedData) return cachedData;
            const hotSymbols = [];
            if (alertTypeList.includes(TrendsAlertTypeA0.HOT)) {
                const popularTickers = await this.getPopularTickers(100);
                popularTickers.forEach((r) => {
                    hotSymbols.push(r.ticker);
                });
            }
            const filteredAlertTypeList = alertTypeList.filter((x) => x !== TrendsAlertTypeA0.HOT);
            const lastPredictionFilter = filteredAlertTypeList.length > 0 ? In(filteredAlertTypeList) : Not(IsNull());
            const symbolFilter = hotSymbols.length > 0 ? In(hotSymbols) : Not(IsNull());
            let records = await this.trendsAiPredictionsRepository.find({
                where: {
                    last_prediction: lastPredictionFilter,
                    symbol: symbolFilter,
                    version: trendsAiVersion
                },
                select: ['symbol', 'version', 'last_prediction', 'last_prediction_date', 'metadata']
            });
            if (filterForPerformance) {
                records = records.filter((record) => {
                    const metadata = record.metadata;
                    const trendsAiPerf = metadata?.backtest_trends_ai_returns;
                    const buyAndHoldPerf = metadata?.backtest_buy_and_hold_returns;
                    if (trendsAiPerf && buyAndHoldPerf) {
                        return trendsAiPerf > buyAndHoldPerf;
                    }
                    // If we don't have performance data, we'll just return true
                    return true;
                });
            }
            await redisSet(this.redis, redisKey, records, { ex: 10 * 60 });
            return records;
        }
        throw new Error('[getTrendsAiQuery] tickerArr or alertTypeList is required');
    }

    async getTickerToAlertMap(
        tickerArr: Array<string>,
        trendsAiVersion: TrendsAiVersion
    ): Promise<{ [key: string]: TrendsAlertType }> {
        if (isNil(tickerArr) || tickerArr.length === 0) return {};
        const predictionArr = await this.getTrendsAiPredictions({ tickerArr, trendsAiVersion });
        return predictionArr.reduce((acc, cur) => {
            const { symbol, last_prediction: lastPrediction } = cur;
            acc[symbol] = lastPrediction;
            return acc;
        }, {});
    }

    async getBreakOutScreenerData(date?: string) {
        const record = await this.breakOutService.getMostRecentBreakouts(date);
        if (!record?.symbols) return undefined;
        const { ormQuery } = this.getScreenerQueryOrder({}, record.symbols);
        const [recordArr, totalCount] = await this.screenerRepository.findAndCount({
            where: ormQuery,
            select: [
                'symbol',
                'name',
                'percent_change',
                'stock_price_current',
                'market_cap',
                'options_volume',
                'iv_percentile_1_yr'
            ]
        });
        const rows = recordArr.map((record) => {
            const watchlistIdArr = undefined;
            const alertType = TrendsAlertTypeA0.BREAKOUT;
            return mapScreenerRecord(record, watchlistIdArr, alertType);
        });
        return {
            rows,
            totalCount,
            updatedAt: recordArr[0]?.last_updated_date_epoch ?? getNowEpoch(-600),
            breakOutDate: record.date
        };
    }

    async getScreenerData(args: { userId: string; query: ScreenerDataQuery }) {
        const { userId, query } = args;
        const { limit, offset, trends_ai_chart } = query;
        const { trend_alert_type: alertType, trends_ai_version: trendsAiVersion, trends_ai_perf_filter } = query;
        const filterForPerformance = trends_ai_perf_filter === 't';
        const alertTypeList =
            !alertType || alertType === ''
                ? []
                : alertType.split(',').map((x) => parseInt(x.trim()) as TrendsAlertType);
        let alertSymbolArr: Array<string> | undefined = undefined;
        if (alertTypeList.length > 0) {
            alertSymbolArr = (
                await this.getTrendsAiPredictions({ alertTypeList, trendsAiVersion, filterForPerformance })
            ).map((x) => x.symbol);
        }
        const { order, ormQuery } = this.getScreenerQueryOrder(query, alertSymbolArr);
        if (envConfig.nodeEnv == 'production') {
            ormQuery['last_updated_date_epoch'] = MoreThan(getNowEpoch(-10 * 3600, true));
        }
        const screenerPromise = this.screenerRepository.findAndCount({
            where: ormQuery,
            order,
            take: limit ?? 10,
            skip: offset ?? 0,
            relations: ['watchlistToScreeners', 'watchlistToScreeners.watchlist'],
            select:
                trends_ai_chart === 'true'
                    ? [
                          'symbol',
                          'name',
                          'percent_change',
                          'stock_price_current',
                          'market_cap',
                          'options_volume',
                          'iv_percentile_1_yr'
                      ]
                    : undefined
        });

        const watchlistIdToColorMapPromise = this.getWatchlistToColorMap(userId);
        const [[recordArr, totalCount], watchlistIdToColorMap] = await Promise.all([
            screenerPromise,
            watchlistIdToColorMapPromise
        ]);
        const symbols = recordArr.map((record) => record.symbol);
        const symbolWatchlistMap = await this.getTickerToWatchlistMap(symbols, watchlistIdToColorMap);
        const tickerToAlertMap = await this.getTickerToAlertMap(symbols, trendsAiVersion);
        const rows = recordArr.map((record) => {
            const watchlistIdArr = symbolWatchlistMap[record.symbol] ?? [];
            const alertType = tickerToAlertMap[record.symbol];
            return mapScreenerRecord(record, watchlistIdArr, alertType);
        });
        return {
            rows,
            totalCount,
            updatedAt: recordArr[0]?.last_updated_date_epoch ?? getNowEpoch(-600)
        };
    }
}
