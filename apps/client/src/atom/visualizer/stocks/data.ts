import { ServerEndpoint, StockChartInterval, StockChartIntervalSecs, StockChartResponse } from '@optionswatch/common';
import { callApi, getCacheExpirationByInterval, getEndpointUrl } from '@optionswatch/utils';
import { atom } from 'jotai';
import { atomWithQuery, queryClientAtom } from 'jotai-tanstack-query';
import { CandlestickData, HistogramData, UTCTimestamp } from 'lightweight-charts';
import { authSessionTokenAtom } from '../../global';
import { atomWithWebSocket, atomWithWebSocketQuery, useRealtimeAtom } from '../../websocket-test';
import { Channel, FetchChannel } from '../../websocket-test/channel';
import { intervalAtom, localTickerAtom, tickerAtom } from '../shared';
import { DAILY_STOCK_QKEY } from '../shared/constant';
import { priceSeriesAtom, volumeSeriesAtom } from './effect/series';
import { TimeSeriesData } from './util';
import { getNyZonedEpoch, getUTCFromNYZonedEpoch } from './util/data';

interface CandlestickRecord {
    time: number;
    open: number;
    high: number;
    low: number;
    close: number;
}

export interface StockChartRecordNew extends Partial<CandlestickRecord> {
    time: UTCTimestamp;
    volume?: number;
}

export const stockBarDataQAtom = atomWithQuery((get) => {
    const ticker = get(localTickerAtom);
    const interval = get(intervalAtom);

    return {
        queryKey: [DAILY_STOCK_QKEY, ticker, interval],
        queryFn: async () => {
            if (!ticker) {
                return;
            }
            const url = getEndpointUrl({
                endpoint: ServerEndpoint.FETCH_STOCKS_CHART_DATA,
                query: { ticker, interval }
            });
            const { data } = await callApi<StockChartResponse>({
                url,
                requireAuth: true,
                bearerToken: get(authSessionTokenAtom),
                numRetries: 3
            });

            if (!data?.data) return undefined;
            return data.data.map((bar) => ({
                ...bar,
                time: getNyZonedEpoch(bar.time.epoch, interval) as UTCTimestamp
            })) as TimeSeriesData[];
        },
        enabled: !!ticker && !!get(authSessionTokenAtom),
        refetchOnWindowFocus: true,
        placeholderData: undefined,
        retry: 5
    };
});

export const stockBarDataWSQAtom = atomWithWebSocketQuery<
    FetchChannel.HistoricalStockBars,
    TimeSeriesData[] | undefined
>((get) => {
    const ticker = get(localTickerAtom);
    const interval = get(intervalAtom);
    return {
        queryKey: [DAILY_STOCK_QKEY, ticker, interval],
        channel: FetchChannel.HistoricalStockBars,
        event: [ticker!, interval],
        postProcess: (_get, data) => {
            return data.map((bar) => ({
                open: bar.o,
                high: bar.h,
                low: bar.l,
                close: bar.c,
                volume: bar.v,
                time: getNyZonedEpoch(bar.t / 1000, interval) as UTCTimestamp
            }));
        },
        enabled: !!ticker,
        gcTime: 1000 * 60 * 60 * 2,
        staleTime: 1000 * 60 * 60 * 2
    };
}, stockBarDataQAtom);

export const missingStockBarDataWSQAtom = atomWithWebSocketQuery<
    FetchChannel.HistoricalStockBars,
    TimeSeriesData[] | undefined
>((get) => {
    const { data } = get(stockBarDataWSQAtom);
    const ticker = get(localTickerAtom);
    const interval = get(intervalAtom);
    const fromNYC = data?.at(-1)?.time;

    const fromUTC = fromNYC ? getUTCFromNYZonedEpoch(fromNYC, get(intervalAtom)) : undefined;
    const unixNow = Date.now() / 1000;

    return {
        queryKey: ['missing-stock-data', ticker!, interval, fromUTC, roundDownTimestamp(unixNow, interval)],
        channel: FetchChannel.HistoricalStockBars,
        event: [ticker!, interval, fromUTC?.toString() ?? ''],
        postProcess: (_get, data) => {
            return data.map((bar) => ({
                open: bar.o,
                high: bar.h,
                low: bar.l,
                close: bar.c,
                volume: bar.v,
                time: getNyZonedEpoch(bar.t / 1000, interval) as UTCTimestamp
            }));
        },
        // this is only enabled if the from time is more than 1 min ago
        enabled: !!data && !!fromUTC && unixNow - fromUTC > 60
    };
});

export const mergedStockBarDataWSQAtom = atom((get) => {
    const historicalQuery = get(stockBarDataWSQAtom);

    if (!get(useRealtimeAtom)) {
        return historicalQuery;
    }

    const missingQuery = get(missingStockBarDataWSQAtom);
    if (missingQuery.isFetching) {
        return { ...historicalQuery, data: undefined };
    }

    if (historicalQuery.data && missingQuery.data && missingQuery.data.length > 0) {
        const queryClient = get(queryClientAtom);
        const query = queryClient
            .getQueryCache()
            .find<TimeSeriesData[]>({ queryKey: [DAILY_STOCK_QKEY, get(localTickerAtom), get(intervalAtom)] });
        const stateData = query?.state.data;

        const lastTime = stateData?.at(-1)?.time;
        if (lastTime) {
            const firstIndexOfNewData = missingQuery.data.findIndex((bar) => bar.time === lastTime);

            if (firstIndexOfNewData >= 0) {
                const slicedData = missingQuery.data.slice(firstIndexOfNewData + 1);
                stateData.push(...slicedData);
                return { ...historicalQuery, data: stateData };
            }
        }
    }

    return historicalQuery;
});

// function withAtomQuery<T, Data>(
//     queryAtom: Atom<AtomWithQueryResult<T>>,
//     fn: (get: Getter, result: AtomWithQueryResult<T>) => Data
// ) {
//     return atom((get) => {
//         const result = get(queryAtom);
//         return {
//             data: fn(get, result),
//             isPending: result.isPending,
//             isLoading: result.isLoading,
//             isFetching: result.isFetching
//         };
//     });
// }

export const latestStockCandleQAtom = atomWithQuery((get) => {
    const ticker = get(tickerAtom);
    const interval = get(intervalAtom);

    return {
        queryKey: ['latest-stock-candle', ticker, interval],
        queryFn: async () => {
            const url = getEndpointUrl({
                endpoint: ServerEndpoint.LATEST_STOCK_CANDLE,
                query: { ticker, interval }
            });
            const { data } = await callApi<{
                time: { epoch: number };
                open: number;
                high: number;
                low: number;
                close: number;
                volume?: number;
            }>({
                url,
                requireAuth: true,
                bearerToken: get(authSessionTokenAtom),
                numRetries: 3
            });
            if (!data) return null;
            return { ...data, time: getNyZonedEpoch(data.time.epoch, interval) as UTCTimestamp };
        },
        refetchOnWindowFocus: true,
        refetchInterval: getCacheExpirationByInterval(interval) * 1000,
        placeholderData: undefined,
        // don't run this if we have no initial price data
        enabled: !!ticker && !!get(stockBarDataQAtom).data && !!get(authSessionTokenAtom)
    };
});

function roundDownTimestamp(timestamp: number, interval: StockChartInterval) {
    const roundedTime = Math.floor(timestamp / StockChartIntervalSecs[interval]) * StockChartIntervalSecs[interval];
    switch (interval) {
        case StockChartInterval.ONE_YEAR: {
            const date = new Date(timestamp * 1000);
            date.setUTCMonth(0, 1);
            date.setUTCHours(0, 0, 0, 0);
            return date.getTime() / 1000;
        }
        case StockChartInterval.SIX_MONTH: {
            const date = new Date(timestamp * 1000);
            date.setUTCMonth(Math.floor(date.getUTCMonth() / 6) * 6);
            date.setUTCDate(1);
            date.setUTCHours(0, 0, 0, 0);
            return date.getTime() / 1000;
        }
        case StockChartInterval.THREE_MONTH: {
            const date = new Date(timestamp * 1000);
            date.setUTCMonth(Math.floor(date.getUTCMonth() / 3) * 3);
            date.setUTCDate(1);
            date.setUTCHours(0, 0, 0, 0);
            return date.getTime() / 1000;
        }
        case StockChartInterval.ONE_MONTH: {
            const date = new Date(timestamp * 1000);
            date.setUTCDate(1);
            date.setUTCHours(0, 0, 0, 0);
            return date.getTime() / 1000;
        }
        case StockChartInterval.ONE_WEEK: {
            const date = new Date(roundedTime * 1000);
            date.setUTCHours(0, 0, 0, 0);
            const day = date.getUTCDay();
            const diff = (day === 0 ? -6 : 1) - day;
            date.setUTCDate(date.getUTCDate() - diff);
            return date.getTime() / 1000;
        }
        default: {
            return roundedTime;
        }
    }
}

export const latestStockCandleWSAtom = atomWithWebSocket<Channel.StockBars, TimeSeriesData>(
    (get) => {
        return {
            channel: Channel.StockBars,
            event: get(localTickerAtom)!,
            postProcess: (get, data) => {
                const series = get(priceSeriesAtom);
                if (!series) return;
                const lastBar = series.data().at(-1) as CandlestickData<UTCTimestamp>;
                if (!lastBar) return;
                const interval = get(intervalAtom);
                const roundedTime = roundDownTimestamp(data.t / 1000, interval);
                const zonedTime = getNyZonedEpoch(roundedTime, interval) as UTCTimestamp;
                const lastVolumeBar = get(volumeSeriesAtom)?.data().at(-1) as HistogramData<UTCTimestamp>;

                if (zonedTime == lastBar.time) {
                    const high = Math.max(lastBar.high, data.h);
                    const low = Math.min(lastBar.low, data.l);
                    const close = data.c;
                    const open = lastBar.open;
                    const volume = lastVolumeBar ? lastVolumeBar.value + data.v : data.v;
                    return {
                        time: zonedTime,
                        open,
                        high,
                        low,
                        close,
                        volume
                    };
                }
                return {
                    time: zonedTime,
                    open: data.o,
                    high: data.h,
                    low: data.l,
                    close: data.c,
                    volume: data.v
                };
            },
            enabled: !!get(localTickerAtom)
        };
    },
    atom((get) => get(latestStockCandleQAtom)?.data ?? undefined)
);
