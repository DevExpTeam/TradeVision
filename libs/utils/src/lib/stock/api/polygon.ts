import {
    HomepageStockData,
    PolygonSnapshotResponse,
    PolygonStockSplitResponse,
    PRICE_PARAMS_REDIS_KEY,
    PriceChartRecord,
    StockChartInterval
} from '@optionswatch/common';
import { IAggs, IRestClient, restClient } from '@polygon.io/client-js';
import Redis from 'ioredis';
import retry from 'retry-as-promised';
import { checkEnvConfig, convertEpochToDateObject, getDateStringXDaysAgo, redisGet, redisSet } from '../../common';
import { callApi } from '../../request';

export async function makePolygonRequest<TResult>(
    action: (client: IRestClient) => Promise<TResult>,
    envConfig: { [key: string]: any }
): Promise<TResult> {
    const checkedEnvConfig = checkEnvConfig(envConfig, [{ key: 'polygonApiKey', type: 'string' }]) as {
        polygonApiKey: string;
    };
    const polygonApiKey = checkedEnvConfig.polygonApiKey;
    return retry(
        async () => {
            const timeoutController = new AbortController();
            const client = restClient(polygonApiKey, 'https://api.polygon.io', {
                signal: timeoutController.signal
            });
            const timeout = setTimeout(() => timeoutController.abort('Timeout calling Polygon API'), 5000);

            try {
                return await action(client);
            } finally {
                clearTimeout(timeout);
            }
        },
        {
            max: 5,
            name: 'Polygon API'
        }
    );
}

const getPolygonIntervalArgsByIntervalString = (interval: string) => {
    const nowTimestampString = `${new Date().getTime()}`;
    switch (interval) {
        case StockChartInterval.ONE_MINUTE:
            return {
                multiplier: 1,
                timespan: 'minute',
                from: getDateStringXDaysAgo(10),
                to: nowTimestampString
            };
        case StockChartInterval.FIVE_MINUTES:
            return {
                multiplier: 5,
                timespan: 'minute',
                from: getDateStringXDaysAgo(10),
                to: nowTimestampString
            };
        case StockChartInterval.FIFTEEN_MINUTES:
            return {
                multiplier: 15,
                timespan: 'minute',
                from: getDateStringXDaysAgo(60),
                to: getDateStringXDaysAgo(0)
            };
        case StockChartInterval.ONE_HOUR:
            return {
                multiplier: 1,
                timespan: 'hour',
                from: getDateStringXDaysAgo(15),
                to: nowTimestampString
            };
        case StockChartInterval.ONE_DAY:
            return {
                multiplier: 1,
                timespan: 'day',
                from: getDateStringXDaysAgo(5 * 365),
                to: nowTimestampString
            };
        case StockChartInterval.ONE_WEEK:
            return {
                multiplier: 1,
                timespan: 'week',
                from: getDateStringXDaysAgo(5 * 365),
                to: nowTimestampString
            };
        case StockChartInterval.ONE_MONTH:
            return {
                multiplier: 1,
                timespan: 'month',
                from: getDateStringXDaysAgo(10 * 365),
                to: nowTimestampString
            };
        case StockChartInterval.THREE_MONTH:
            return {
                multiplier: 3,
                timespan: 'month',
                from: getDateStringXDaysAgo(20 * 365),
                to: nowTimestampString
            };
        case StockChartInterval.SIX_MONTH:
            return {
                multiplier: 6,
                timespan: 'month',
                from: getDateStringXDaysAgo(20 * 365),
                to: nowTimestampString
            };
        case StockChartInterval.ONE_YEAR:
            return {
                multiplier: 1,
                timespan: 'year',
                from: getDateStringXDaysAgo(20 * 365),
                to: nowTimestampString
            };
        default:
            return {
                multiplier: 1,
                timespan: 'day',
                from: getDateStringXDaysAgo(5 * 365),
                to: nowTimestampString
            };
    }
};

interface PriceParam {
    ticker: string;
    from_date: string;
    to_date: string;
}

interface TickerEventPayload {
    results: {
        events: Array<{
            date: string;
            ticker_change: {
                ticker: string;
            };
        }>;
    };
}

const getTickerEventUrl = (ticker: string, apiKey: string) =>
    `https://api.polygon.io/vX/reference/tickers/${ticker}/events?types=ticker_change&apiKey=${apiKey}`;

async function getPricesParams(args: {
    ticker: string;
    startDate: string;
    endDate: string;
    envConfig: { [key: string]: any };
    redis?: Redis;
}): Promise<Array<PriceParam>> {
    const { ticker, startDate, endDate, envConfig, redis } = args;

    const redisKey = PRICE_PARAMS_REDIS_KEY(ticker);
    if (redis) {
        const cachedData = await redisGet<Array<PriceParam>>(redis, redisKey);
        if (cachedData) {
            const lastEvent = cachedData[cachedData.length - 1];
            if (new Date(lastEvent.from_date).getTime() < new Date(startDate).getTime()) {
                return [
                    {
                        ticker: ticker,
                        from_date: startDate,
                        to_date: endDate
                    }
                ];
            }
            return cachedData;
        }
    }

    const checkedEnvConfig = checkEnvConfig(envConfig, [{ key: 'polygonApiKey', type: 'string' }]) as {
        polygonApiKey: string;
    };

    try {
        const tickerEventUrl = getTickerEventUrl(ticker, checkedEnvConfig.polygonApiKey);
        const response = await callApi<TickerEventPayload>({
            url: tickerEventUrl,
            requireAuth: false,
            timeout: 2000
        });

        const rawEvents = response.data?.results?.events ?? [];

        // Handle cases with no events or single event
        if (rawEvents.length <= 1) {
            return [
                {
                    ticker: ticker,
                    from_date: startDate,
                    to_date: endDate
                }
            ];
        }

        // Sort events by date and extract ticker information
        const events = rawEvents
            .map((event) => ({
                date: event.date,
                ticker: event.ticker_change?.ticker ?? null
            }))
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

        const lastEvent = events[events.length - 1];
        if (new Date(lastEvent.date).getTime() < new Date(startDate).getTime()) {
            return [
                {
                    ticker: ticker,
                    from_date: startDate,
                    to_date: endDate
                }
            ];
        }

        // Generate parameters for each period
        const params: PriceParam[] = [];

        for (let i = 0; i < events.length; i++) {
            const currentEvent = events[i];

            if (i === 0) {
                // First event
                const nextDate = events[i + 1].date;
                params.push({
                    ticker: currentEvent.ticker,
                    from_date: startDate,
                    to_date: nextDate
                });
            } else if (i === events.length - 1) {
                // Last event
                params.push({
                    ticker: currentEvent.ticker,
                    from_date: currentEvent.date,
                    to_date: endDate
                });
            } else {
                // Middle events
                const nextDate = events[i + 1].date;
                params.push({
                    ticker: currentEvent.ticker,
                    from_date: currentEvent.date,
                    to_date: nextDate
                });
            }
        }

        if (redis) {
            await redisSet(redis, redisKey, params, { ex: 60 * 60 }); // Cache for 1 hour
        }

        return params;
    } catch (error) {
        // Return single period with original ticker in case of error
        return [
            {
                ticker: ticker,
                from_date: startDate,
                to_date: endDate
            }
        ];
    }
}

export async function getPolygonStockPrice(args: {
    ticker: string;
    envConfig: { [key: string]: any };
    interval?: string;
    fromDate?: string;
    toDate?: string;
    descending?: boolean;
    limit?: number;
    redis?: Redis;
}): Promise<Array<PriceChartRecord>> {
    const { ticker, envConfig, interval, fromDate, toDate, descending, limit, redis } = args;
    const { multiplier, timespan, from, to } = getPolygonIntervalArgsByIntervalString(interval ?? '1D');
    const checkedFromDate = fromDate ?? from;
    try {
        const pricesParams = await getPricesParams({
            ticker: ticker,
            startDate: checkedFromDate,
            endDate: toDate ?? to,
            envConfig: envConfig,
            redis
        });

        let results: any[] = [];
        let response;

        for (const param of pricesParams) {
            const { from_date, to_date, ticker } = param;

            response = await makePolygonRequest<IAggs>(
                (client) =>
                    client.stocks.aggregates(ticker, multiplier, timespan, from_date, to_date, {
                        adjusted: 'true',
                        sort: descending ? 'desc' : 'asc',
                        limit: limit ?? 50000
                    }),
                envConfig
            );
            if ((response?.results ?? []).length == 0) {
                response = await makePolygonRequest<IAggs>(
                    (client) =>
                        client.stocks.aggregates(`I:${ticker}`, multiplier, timespan, from_date, to_date, {
                            adjusted: 'true',
                            sort: descending ? 'desc' : 'asc',
                            limit: limit ?? 50000
                        }),
                    envConfig
                );
            }
            results = [
                ...results,
                ...(response?.results?.filter((record) => !results.find((rec) => rec.t === record.t)) ?? [])
            ];
        }

        if (results.length == 0) {
            throw new Error(`[getPolygonStockPrice] Polygon API returned an error: ${JSON.stringify(response)}`);
        }
        return results.map((record) => ({
            time: record.t ? convertEpochToDateObject({ epoch: Math.round(record.t / 1000) }) : undefined,
            open: record.o,
            high: record.h,
            low: record.l,
            close: record.c,
            volume: record.v
        }));
    } catch (e) {
        console.log('[getPolygonStockPrice] Error: ', e);
        return [];
    }
}

function checkEmptyResult<T>(record?: PolygonSnapshotResponse) {
    if (!record?.results || record.results.length === 0 || !record.results[0]?.session) {
        return null;
    }
    return record as unknown as T;
}

function getSnapShotUrl(ticker: string, polygonApiKey: string) {
    return `https://api.polygon.io/v3/snapshot?ticker.any_of=${ticker}&apiKey=${polygonApiKey}`;
}

export async function getPolygonLatestStockPrice(args: {
    tickers: Array<string>;
    envConfig: { [key: string]: any };
}): Promise<Array<HomepageStockData> | undefined> {
    const { tickers, envConfig } = args;
    const tickerCsv = tickers.join(',');
    try {
        const checkedEnvConfig = checkEnvConfig(envConfig, [{ key: 'polygonApiKey', type: 'string' }]) as {
            polygonApiKey: string;
        };
        const polygonApiKey = checkedEnvConfig.polygonApiKey;
        const stockUrl = getSnapShotUrl(tickerCsv, polygonApiKey);
        const indexUrl = getSnapShotUrl(`I:${tickerCsv}`, polygonApiKey);

        // if stock
        const response = await callApi<PolygonSnapshotResponse>({
            url: stockUrl,
            requireAuth: false,
            timeout: 2000
        });
        const payload = checkEmptyResult<PolygonSnapshotResponse>(response.data);
        if (payload && payload.results && payload.results.length > 0) {
            return payload.results.map((record) => ({
                symbol: record.ticker,
                lastPrice: record.session?.price ?? record.session?.close,
                percentChange: record.session?.change_percent,
                name: record.name
            }));
        }

        // if stock not found then try index
        const indexResponse = await callApi<PolygonSnapshotResponse>({
            url: indexUrl,
            requireAuth: false,
            timeout: 2000
        });
        const indexPayload = checkEmptyResult<PolygonSnapshotResponse>(indexResponse.data);
        if (indexPayload && indexPayload.results && indexPayload.results.length > 0) {
            return indexPayload.results.map((record) => ({
                symbol: record.ticker.replace('I:', ''),
                lastPrice: record?.value,
                percentChange: record?.session?.change_percent,
                name: record.name
            }));
        }
        throw new Error(`[getPolygonLatestStockPrice] Polygon API returned an error: ${JSON.stringify(response)}`);
    } catch (e) {
        console.log('[getPolygonLatestStockPrice] Error: ', e);
        return undefined;
    }
}

export async function getStockSplits(
    tickers: Array<string>,
    startDate: string,
    endDate: string,
    envConfig: { [key: string]: any }
) {
    try {
        const { polygonApiKey } = checkEnvConfig(envConfig, [{ key: 'polygonApiKey', type: 'string' }]) as {
            polygonApiKey: string;
        };

        const results = await Promise.all(
            tickers.map(async (ticker) => {
                const url = `https://api.polygon.io/v3/reference/splits?ticker=${ticker}&limit=1000&execution_date.gte=${startDate}&execution_date.lte=${endDate}&apiKey=${polygonApiKey}`;

                return await callApi<PolygonStockSplitResponse>({
                    url: url,
                    requireAuth: false,
                    timeout: 2000
                });
            })
        );

        return results.map((row) => row.data?.results);
    } catch (e) {
        console.log('[getStockSplits] Error: ', e);
        return undefined;
    }
}

export async function getAllStockSplits(startDate: string, endDate: string, envConfig: { [key: string]: any }) {
    const { polygonApiKey } = checkEnvConfig(envConfig, [{ key: 'polygonApiKey', type: 'string' }]) as {
        polygonApiKey: string;
    };
    try {
        const url = `https://api.polygon.io/v3/reference/splits?limit=1000&execution_date.gte=${startDate}&execution_date.lte=${endDate}&apiKey=${polygonApiKey}`;
        const result = await callApi<PolygonStockSplitResponse>({
            url,
            requireAuth: false,
            timeout: 2000
        });
        return result.data?.results;
    } catch (e) {
        console.log('[getAllStockSplits] Error: ', e);
        return undefined;
    }
}
