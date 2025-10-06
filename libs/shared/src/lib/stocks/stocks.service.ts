import { RedisService } from '@liaoliaots/nestjs-redis';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
    HomepageStockData,
    LAST_PRICE_REDIS_KEY,
    NEWS_REDIS_KEY,
    NEW_DIVIDENDS_REDIS_KEY,
    NEW_EARNINGS_REDIS_KEY,
    PRICE_REDIS_KEY,
    PolygonNewsArticle,
    PriceChartRecord,
    StockNewsApiArticle,
    UPCOMING_NEW_EARNINGS_REDIS_KEY
} from '@optionswatch/common';
import {
    DividendsEntity,
    EarningsEntity,
    NewsSummaryEntity,
    PopularTickerEntity,
    RecentTickerEntity,
    ScreenerEntity
} from '@optionswatch/entities';
import {
    NYSEMarket,
    callApi,
    convertEpochToDateString,
    getCacheExpirationByInterval,
    getDateStringXDaysAgo,
    getNowEpoch,
    getPolygonLatestStockPrice,
    getPolygonStockPrice,
    makeUrl,
    redisGet,
    redisSet
} from '@optionswatch/utils';
import Redis from 'ioredis';
import { isNil } from 'lodash';
import 'moment-timezone';
import { FindOptionsWhere, In, MoreThan, Repository } from 'typeorm';
import { config } from '../configurations';

@Injectable()
export class StocksService {
    private readonly redis: Redis;
    // private readonly openai: OpenAI;

    polygonNewsUrl = 'https://api.polygon.io/v2/reference/news';

    constructor(
        @InjectRepository(ScreenerEntity)
        private screenerRepository: Repository<ScreenerEntity>,

        @InjectRepository(RecentTickerEntity)
        private recentTickerRepository: Repository<RecentTickerEntity>,

        @InjectRepository(PopularTickerEntity)
        private popularTickerRepository: Repository<PopularTickerEntity>,

        @InjectRepository(NewsSummaryEntity)
        private newsSummaryRepository: Repository<NewsSummaryEntity>,

        @InjectRepository(EarningsEntity)
        private earningsRepository: Repository<EarningsEntity>,

        @InjectRepository(DividendsEntity)
        private dividendsRepository: Repository<DividendsEntity>,

        private readonly redisService: RedisService
    ) {
        this.redis = this.redisService.getClient();
        if (process.env.NODE_ENV === 'test') return;
    }

    async getUpcomingEarnings() {
        const redisKey = UPCOMING_NEW_EARNINGS_REDIS_KEY;
        const cachedData = await redisGet<Array<EarningsEntity>>(this.redis, redisKey);

        if (cachedData) {
            if (cachedData[0] && cachedData[0].date) {
                return cachedData;
            } else {
                return [];
            }
        }

        const currentDate = new Date();

        const currentDateString = currentDate.toISOString().slice(0, 10);

        const where: FindOptionsWhere<EarningsEntity> = {
            date: MoreThan(currentDateString) as any
        };

        try {
            const earnings = await this.earningsRepository.find({ where });

            if (earnings && earnings.length > 0) {
                await redisSet(this.redis, redisKey, earnings, { ex: 1 * 60 * 5 });
                return earnings;
            } else {
                return [];
            }
        } catch (error) {
            console.error('Error fetching upcoming earnings from database:', error);
            return null;
        }
    }

    async getNewsByTicker(ticker: string): Promise<{ results: PolygonNewsArticle[] }> {
        let data: PolygonNewsArticle[] = [];
        const tickerMapping = { SPX: 'SPY', VIX: 'VIXY' };
        const mappedTicker = (tickerMapping[ticker] || ticker).replace('.', '-');
        const redisKey = NEWS_REDIS_KEY(mappedTicker);
        const cachedData = await redisGet<{ results: PolygonNewsArticle[] }>(this.redis, redisKey);
        if (!isNil(cachedData)) return cachedData;
        try {
            const urlParams = { tickers: mappedTicker, token: config().stockNewsApiKey, items: 30, page: 1 };
            const url = makeUrl('https://stocknewsapi.com/api/v1', urlParams);
            const response = await callApi<{ data: StockNewsApiArticle[] }>({ url, method: 'GET', requireAuth: false });
            const mappedArticles = (response?.data?.data ?? []).map((article) => ({
                publisher: { name: article.source_name },
                title: article.title,
                author: article.source_name,
                published_utc: new Date(article.date).toISOString(),
                description: '',
                tickers: [ticker],
                article_url: article.news_url,
                insights: [{ ticker, sentiment: article.sentiment, sentiment_reasoning: article.text }]
            }));
            data = mappedArticles;
        } catch (e) {
            console.log(`getNewsByTicker ERROR: ${e}`);
        }
        const payload = { results: data };
        const isOpen = new NYSEMarket().isOpen();
        const cachePeriod = isOpen ? 10 * 60 : 30 * 60;
        await redisSet(this.redis, redisKey, payload, { ex: cachePeriod });
        return payload;
    }

    async getEarnings(symbol: string) {
        const redisKey = NEW_EARNINGS_REDIS_KEY(symbol);
        const cachedData = await redisGet<Array<EarningsEntity>>(this.redis, redisKey);

        if (cachedData) {
            if (cachedData[0] && cachedData[0].date) {
                return cachedData;
            } else {
                return null;
            }
        }

        try {
            const earnings = await this.earningsRepository.find({
                where: { ticker: symbol },
                order: { date: 'ASC' }
            });

            if (earnings && earnings.length > 0) {
                await redisSet(this.redis, redisKey, earnings, { ex: 1 * 60 * 5 });
                return earnings;
            } else {
                return null;
            }
        } catch (error) {
            console.error('Error fetching earnings from database:', error);
            return null;
        }
    }

    async getDividends(symbol: string) {
        const redisKey = NEW_DIVIDENDS_REDIS_KEY(symbol);
        const cachedData = await redisGet<Array<DividendsEntity>>(this.redis, redisKey);

        if (cachedData) {
            if (cachedData[0] && cachedData[0].ex_dividend_date) {
                return cachedData;
            } else {
                return null;
            }
        }

        try {
            const dividends = await this.dividendsRepository.find({
                where: { ticker: symbol },
                order: { date: 'ASC' }
            });

            if (dividends && dividends.length > 0) {
                await redisSet(this.redis, redisKey, dividends, { ex: 1 * 60 * 5 });
                return dividends;
            } else {
                return null;
            }
        } catch (error) {
            console.error('Error fetching dividends from database:', error);
            return null;
        }
    }

    async getPriceLast(args: { ticker: string; interval?: string }) {
        const { ticker, interval } = args;
        const envConfig = config();
        const fromDate = getDateStringXDaysAgo(30);
        const data = await getPolygonStockPrice({ ticker, envConfig, interval, fromDate, descending: true, limit: 1 });
        return { data: data[0] };
    }

    async getPrices(args: {
        ticker: string;
        userId?: string;
        interval?: string;
        fromDate?: string;
        toDate?: string;
        saveInPopularTickers?: string;
        limit?: number;
    }) {
        const { ticker, userId, interval, fromDate, toDate, saveInPopularTickers = 'true', limit } = args;
        if (userId && saveInPopularTickers === 'true') {
            const { name } = await this.screenerRepository.findOne({ where: { symbol: ticker } });
            if (name) {
                const currentDate = convertEpochToDateString({ slashOrDash: 'dash' });
                const record = this.recentTickerRepository.create({
                    user_id: userId,
                    ticker,
                    name,
                    last_active: getNowEpoch()
                });
                const recentPromise = this.recentTickerRepository.save(record);
                const existingPopularRecordPromise = this.popularTickerRepository.findOne({
                    where: { date: currentDate, ticker }
                });
                const [existingPopularRecord] = await Promise.all([existingPopularRecordPromise, recentPromise]);
                if (existingPopularRecord) {
                    existingPopularRecord.count += 1;
                    await this.popularTickerRepository.save(existingPopularRecord);
                } else {
                    const record = this.popularTickerRepository.create({ date: currentDate, ticker, name, count: 1 });
                    await this.popularTickerRepository.save(record);
                }
            }
        }
        const envConfig = config();
        const redisKey = PRICE_REDIS_KEY(ticker, interval, fromDate, toDate);
        const cachedData = await redisGet<Array<PriceChartRecord>>(this.redis, redisKey);
        if (cachedData) {
            return { data: cachedData };
        }
        const data = await getPolygonStockPrice({
            ticker,
            envConfig,
            interval,
            fromDate,
            toDate,
            limit,
            redis: this.redis
        });
        const ex = getCacheExpirationByInterval(interval);
        await redisSet(this.redis, redisKey, data, { ex });
        return { data };
    }

    async latestStockCandle({ ticker, interval }: { ticker: string; interval?: string }) {
        const envConfig = config();
        // const redisKey = LATEST_CANDLE_REDIS_KEY(ticker, interval);
        // const cachedData = await redisGet<PriceChartRecord>(this.redis, redisKey);
        // if (cachedData) {
        //     return cachedData;
        // }
        const data = await getPolygonStockPrice({
            ticker,
            envConfig,
            interval,
            fromDate: getDateStringXDaysAgo(1),
            toDate: getDateStringXDaysAgo(0),
            limit: 1,
            redis: this.redis,
            descending: true
        });

        if (data.length !== 1) return null;

        // const ex = getCacheExpirationByInterval(interval);
        // await redisSet(this.redis, redisKey, data[0], { ex });
        return data[0];
    }

    async getLastStockPrice(tickers: Array<string>, delayed?: boolean): Promise<Array<HomepageStockData>> {
        const envConfig = config();
        const getScreenerLastPrice = async (tickers: Array<string>): Promise<Array<HomepageStockData>> => {
            const screenerEntityArr = await this.screenerRepository.find({
                where: { symbol: In(tickers) }
            });
            return screenerEntityArr.map((screenerEntity) => ({
                symbol: screenerEntity?.symbol,
                lastPrice: screenerEntity?.stock_price_current,
                percentChange: screenerEntity?.percent_change,
                name: screenerEntity?.name
            }));
        };

        if (delayed) {
            return await getScreenerLastPrice(tickers);
        }
        const redisKey = LAST_PRICE_REDIS_KEY(tickers.join(','));
        const cachedData = await redisGet<Array<HomepageStockData>>(this.redis, redisKey, true);
        if (cachedData) return cachedData;
        let data: Array<HomepageStockData> | undefined = undefined;
        try {
            data = await getPolygonLatestStockPrice({ tickers, envConfig });
            if (!data) {
                throw new Error('Polygon API call failed');
            }
        } catch (e) {
            data = await getScreenerLastPrice(tickers);
        }
        if (data) {
            await redisSet(this.redis, redisKey, data, { ex: 20 });
            return data;
        }
        return undefined;
    }

    // NOTE: using last api version (leave this here until Grok3 API is realesed)

    // async getStockSummaryByGrok(ticker: string) {
    //     const Section = z.array(z.object({ title: z.string(), description: z.string() }));
    //     const TickerSummary = z.object({
    //         news_summary_this_week: Section,
    //         forecast_range: z.string(),
    //         key_factors_impacting_range: Section
    //     });

    //     try {
    //         if (GROK_AI_TOP_200_TICKERS.includes(ticker)) {
    //             const tickerInTop100 = GROK_AI_TOP_200_TICKERS.slice(0, 100).includes(ticker);
    //             const redisCacheTime = 60 * 60 * (tickerInTop100 ? 24 : 1); // 1h for top 100 tickers and 24h for the rest
    //             const tickerMapping = { SPX: 'SPY', VIX: 'VIXY' };
    //             const mappedTicker = (tickerMapping[ticker] || ticker).replace('.', '-');
    //             const redisKey = GROK_SUMMARY_REDIS_KEY(mappedTicker);
    //             const cachedData = await redisGet<{ result: string }>(this.redis, redisKey);

    //             if (!isNil(cachedData)) {
    //                 const ttl = await this.redis.ttl(redisKey);
    //                 const savedTime = Date.now() - (redisCacheTime * 60 * 60 - ttl) * 1000;
    //                 return {
    //                     ...cachedData,
    //                     updatedAt: `${moment(savedTime).tz('America/New_York').format('ddd HH:mm')} (NY time)`
    //                 };
    //             }

    //             const completion = await this.openai.chat.completions.create({
    //                 model: 'grok-2-1212',
    //                 messages: [
    //                     {
    //                         role: 'system',
    //                         content: 'You are Grok, a financial analysis AI. Provide stock analysis within 300 tokens'
    //                     },
    //                     {
    //                         role: 'user',
    //                         content: `${ticker} short term forecast. Should include sections: News Summary This Week, Forecast Range & Key Factors Impacting (keep each section brief and averaging 10 tokens description)`
    //                     }
    //                 ],
    //                 response_format: zodResponseFormat(TickerSummary, 'ticker_summary'),
    //                 max_completion_tokens: 300,
    //                 presence_penalty: 0,
    //                 frequency_penalty: 0
    //             });

    //             // make sure we get an uncut response
    //             if (completion.choices[0].finish_reason !== 'length') {
    //                 const result = JSON.parse(completion.choices[0].message.content);

    //                 if (result) {
    //                     await redisSet(this.redis, redisKey, { result }, { ex: redisCacheTime });

    //                     return {
    //                         result,
    //                         updatedAt: `${moment().tz('America/New_York').format('ddd HH:mm')} (NY time)`
    //                     };
    //                 }
    //             }
    //         } else {
    //             return { result: `Not available for ${ticker}` };
    //         }
    //     } catch (e) {
    //         console.log(`getStockSummaryByGrok ERROR: ${e}`);
    //         return null;
    //     }
    // }

    async getStockSummaryByGrok(ticker: string) {
        const data = await this.newsSummaryRepository.findOne({
            where: { symbol: ticker.toUpperCase() },
            order: { last_updated: 'desc' }
        });
        return data;
    }
}
