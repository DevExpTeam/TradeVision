import { TStackResult, _unwrapRes } from '@optionswatch/client/atom/util';
import {
    GROK_AI_TOP_50_TICKERS,
    GexKeyPoints,
    GrokSummaryResponse,
    OptionsChainDataResponse,
    PolygonNewsArticle,
    RecentAndPopularTicker,
    ScreenerCol,
    ScreenerRecord,
    ServerEndpoint,
    StockChartInterval,
    StockChartResponse,
    TrendsAiSummary,
    TrendsAllPredictionsResponse
} from '@optionswatch/common';
import { callApi, getEndpointUrl, getScreenerRecordApi, populateGreek } from '@optionswatch/utils';
import deepEquals from 'fast-deep-equal';
import { atom } from 'jotai';
import { atomWithQuery } from 'jotai-tanstack-query';
import { atomWithStorage, selectAtom } from 'jotai/utils';
import { CandlestickData, UTCTimestamp } from 'lightweight-charts';
import _ from 'lodash';
import isNil from 'lodash/isNil';
import {
    expirationDateAtom,
    getExpirationDatesQuery,
    getInterestRateQuery,
    getLastPriceQuery,
    getOptionChainQueryArray,
    screenerRowAtom,
    visualizerViewTypeAtom
} from '.';
import { authAtom, authSessionTokenAtom, authSubscribedAtom, marketOpenAtom } from '../../global';
import { trendsAiVersionAtom } from '../../screener';
import { useRealtimeAtom } from '../../websocket-test';
import { latestStockCandleWSAtom } from '../stocks';
import { getNyZonedEpoch } from '../stocks/util';
import { intervalAtom, localTickerAtom } from './base';
import {
    BREAKOUTS_QKEY,
    DAILY_STOCK_QKEY,
    GEX_QKEY,
    NEWS_QKEY,
    POPULAR_TICKERS_QKEY,
    PREDICTION_SUMMARY_QKEY,
    PREDICTION_TIME_SERIES_QKEY,
    RAW_STOCK_DIVIDENDS_EVENTS_QKEY,
    RAW_STOCK_EVENTS_QKEY,
    RECENT_TICKERS_QKEY,
    SCREENER_ROW_QKEY,
    SUPPORT_HISTORY_QKEY
} from './constant';
import { DividendsEntity, EarningsEntity } from '../../../../../../libs/entities/src';
import { priceSeriesAtom } from '../stocks/effect/series';

const interestRateQAtom = atomWithQuery<TStackResult<number | undefined>>(() => getInterestRateQuery());
const interestRateAtom = atom((get) => _unwrapRes(get(interestRateQAtom)));

const dynamicLastPriceQAtom = atomWithQuery<TStackResult<number | undefined>>((get) => {
    const screenerRow = get(screenerRowAtom);
    const isSubscribed = get(authSubscribedAtom);
    const ticker = screenerRow?.id;
    const queryMap = getLastPriceQuery({ isStatic: false, ticker, defaultValue: screenerRow?.stockPriceCurrent });
    return {
        ...queryMap,
        refetchInterval: isSubscribed ? 5000 : undefined,
        refetchOnWindowFocus: false
    };
});
const _dynamicLastPriceAtom = atom((get) => {
    const staticLastPrice = get(staticLastPriceAtom);
    const ticker = get(screenerRowAtom)?.id;
    const res = _unwrapRes(get(dynamicLastPriceQAtom), { queryKey: [ticker] });

    // return res if it is not undefined, otherwise return staticLastPrice for faster loading
    return res || staticLastPrice;
});
export const dynamicLastPriceAtom = selectAtom(_dynamicLastPriceAtom, (data) => data, deepEquals);

export const realtimePriceAtom = atom((get) => {
    if (get(useRealtimeAtom)) {
        const nextCandle = get(latestStockCandleWSAtom);
        const series = get(priceSeriesAtom);
        if (!nextCandle || !series || series.data().length == 0) return;

        const lastCandle = series.data().at(-1)! as CandlestickData<UTCTimestamp>;
        if (lastCandle.time > nextCandle.time) {
            return lastCandle.close;
        }
        return nextCandle.close;
    }
    return get(dynamicLastPriceAtom);
});

const staticLastPriceQAtom = atomWithQuery<TStackResult<number | undefined>>((get) => {
    const screenerRow = get(screenerRowAtom);
    const ticker = screenerRow?.id;
    const queryMap = getLastPriceQuery({ isStatic: true, ticker, defaultValue: screenerRow?.stockPriceCurrent });
    return {
        ...queryMap,
        refetchInterval: undefined,
        refetchOnWindowFocus: false
    };
});
const _staticLastPriceAtom = atom((get) => {
    const ticker = get(screenerRowAtom)?.id;
    return _unwrapRes(get(staticLastPriceQAtom), { queryKey: [ticker] });
});
export const staticLastPriceAtom = selectAtom(_staticLastPriceAtom, (data) => data, deepEquals);

const expirationDatesQAtom = atomWithQuery<TStackResult<Array<string> | undefined>>((get) => {
    const screenerRow = get(screenerRowAtom);
    const ticker = get(localTickerAtom) ?? undefined;
    // assume the screener has options to cut down on load time
    const hasOptions = !screenerRow ? true : screenerRow?.[ScreenerCol.HAS_OPTIONS];
    const authSessionToken = get(authSessionTokenAtom);
    const isMarketOpen = get(marketOpenAtom);

    const viewType = get(visualizerViewTypeAtom);

    const userId = get(authAtom)?.session?.user?.id;

    const queryMap = getExpirationDatesQuery({ ticker, authSessionToken, hasOptions, viewType, userId });
    return {
        ...queryMap,
        refetchInterval: isMarketOpen ? 10 * 60 * 1000 : undefined,
        refetchOnWindowFocus: true
    };
});
const _expirationDatesAtom = atom((get) => {
    // we dont need to wait for the screener to load here; assume its correct
    const ticker = get(localTickerAtom);
    return _unwrapRes(get(expirationDatesQAtom), { queryKey: [ticker] });
});
export const expirationDatesAtom = selectAtom(_expirationDatesAtom, (data) => data, deepEquals);

export const selectedOptionQAtom = atomWithQuery<TStackResult<OptionsChainDataResponse | undefined>>((get) => {
    const [expirationDate, ticker] = [get(expirationDateAtom), get(localTickerAtom) ?? undefined];
    const isSubscribed = get(authSubscribedAtom);
    const authSessionToken = get(authSessionTokenAtom);
    const isMarketOpen = get(marketOpenAtom);
    const viewType = get(visualizerViewTypeAtom);
    const refetchInterval = isSubscribed ? (isMarketOpen ? 10000 : 120000) : undefined;

    const userId = get(authAtom)?.session?.user?.id;

    const expirationDateArray = expirationDate ? [expirationDate] : get(assumedOptionExpirationsAtom) ?? [];

    const optionChainQueryArr = getOptionChainQueryArray({
        ticker,
        isSubscribed,
        expirationDateArray,
        authSessionToken,
        viewType,
        userId
    });
    return { ...optionChainQueryArr[0], refetchInterval };
});
const _selectedOptionAtom = atom((get) => {
    const ticker = get(screenerRowAtom)?.id;
    const lastPrice = get(realtimePriceAtom);
    const interestRate = get(interestRateAtom);
    if (isNil(lastPrice) || isNil(interestRate)) return;
    const response = _unwrapRes(get(selectedOptionQAtom), { queryKey: [ticker] });
    if (isNil(response)) return;
    const { calls, puts } = response;
    const finalCall = populateGreek({ map: calls, lastPrice, interestRate });
    const finalPut = populateGreek({ map: puts, lastPrice, interestRate });
    return { puts: finalPut, calls: finalCall };
});
export const selectedOptionAtom = selectAtom(_selectedOptionAtom, (data) => data, deepEquals);

// const strikesQAtom = atomWithQuery<TStackResult<Array<number> | undefined>>((get) => {
//     const [expirationDate, ticker] = [get(expirationDateAtom), get(screenerRowAtom)?.id];
//     const authSessionToken = get(authSessionTokenAtom);

//     const userId = get(authAtom)?.session?.user?.id;

//     const strikesQueryArr = getOptionStrikeQueryArray({
//         ticker,
//         expirationDateArray: [expirationDate],
//         authSessionToken,
//         userId
//     });
//     const isMarketOpen = get(marketOpenAtom);
//     return { ...strikesQueryArr[0], refetchInterval: isMarketOpen ? 10 * 60 * 1000 : undefined };
// });

export const strikesAtom = atom((get) => {
    const { data: selectedOption } = get(selectedOptionQAtom);
    if (!selectedOption || !selectedOption.result) return;
    return Object.keys(selectedOption.result.calls)
        .map((key) => parseFloat(key))
        .toSorted((a, b) => a - b);
});

export const trendsPredictionsQAtom = atomWithQuery<TrendsAllPredictionsResponse | undefined>((get) => {
    const ticker = get(localTickerAtom);
    const trendsAiVersion = get(trendsAiVersionAtom);
    return {
        queryKey: [PREDICTION_TIME_SERIES_QKEY, ticker, trendsAiVersion],
        queryFn: async () => {
            if (!ticker) {
                return;
            }
            const url = getEndpointUrl({
                endpoint: ServerEndpoint.TRENDS_PREDICTION_TIME_SERIES,
                query: { ticker, trends_ai_version: trendsAiVersion }
            });
            const { data } = await callApi<TrendsAllPredictionsResponse>({
                url,
                requireAuth: true,
                bearerToken: get(authSessionTokenAtom),
                numRetries: 3
            });
            return data;
        },
        enabled: !!ticker,
        refetchInterval: 5 * 60 * 1000
    };
});

export const trendsPredictionSummaryQAtom = atomWithQuery<TrendsAiSummary | undefined>((get) => {
    const ticker = get(localTickerAtom);
    const trendsAiVersion = get(trendsAiVersionAtom);
    return {
        queryKey: [PREDICTION_SUMMARY_QKEY, ticker, trendsAiVersion],
        queryFn: async () => {
            if (!ticker) {
                return;
            }
            const url = getEndpointUrl({
                endpoint: ServerEndpoint.TRENDS_PREDICTION_SUMMARY,
                query: { ticker, trends_ai_version: trendsAiVersion }
            });
            const { data } = await callApi<TrendsAiSummary>({
                url,
                requireAuth: true,
                bearerToken: get(authSessionTokenAtom),
                numRetries: 3
            });
            return data;
        },
        enabled: !!ticker,
        refetchInterval: 5 * 60 * 1000
    };
});

export const trendsAvailableAtom = atom((get) => !_.isNil(get(trendsPredictionsQAtom)?.data?.data));

// export const rawDailyStockQAtom = atomWithQuery<StockChartResponse | undefined>((get) => {
//     const ticker = get(localTickerAtom);
//     const interval = get(intervalAtom);
//     return {
//         queryKey: [DAILY_STOCK_QKEY, ticker, interval],
//         queryFn: async () => {
//             if (!ticker) {
//                 return;
//             }
//             const url = getEndpointUrl({
//                 endpoint: ServerEndpoint.FETCH_STOCKS_CHART_DATA,
//                 query: { ticker, interval }
//             });
//             const { data } = await callApi<StockChartResponse>({
//                 url,
//                 requireAuth: true,
//                 bearerToken: get(authSessionTokenAtom),
//                 numRetries: 3
//             });
//             return data;
//         },
//         enabled: !!ticker,
//         refetchOnWindowFocus: true,
//         // refetchInterval: getCacheExpirationByInterval(interval) * 1000,
//         placeholderData: undefined
//     };
// });

export const spyBarDataQAtom = atomWithQuery((get) => {
    const ticker = 'SPY';
    const interval = get(intervalAtom);
    return {
        queryKey: [DAILY_STOCK_QKEY, ticker, interval],
        queryFn: async () => {
            const url = getEndpointUrl({
                endpoint: ServerEndpoint.FETCH_STOCKS_CHART_DATA,
                query: { ticker, interval, saveInPopularTickers: 'false' }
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
            }));
        },
        refetchInterval: 24 * 60 * 60 * 1000,
        enabled: !!get(authSessionTokenAtom)
    };
});

export const rawStockEventsQAtom = atomWithQuery<Array<EarningsEntity>>((get) => {
    const ticker = get(localTickerAtom);
    const isSubscribed = get(authSubscribedAtom);
    const authSessionToken = get(authSessionTokenAtom);
    return {
        queryKey: [RAW_STOCK_EVENTS_QKEY, ticker],
        queryFn: async () => {
            if (!isSubscribed || !ticker) {
                return [];
            }
            const url = getEndpointUrl({
                endpoint: ServerEndpoint.GET_STOCKS_EVENTS,
                replace: { ticker },
                query: { event_type: 'earnings' }
            });
            const { data } = await callApi<Array<EarningsEntity>>({
                url,
                requireAuth: true,
                bearerToken: authSessionToken
            });
            return data ?? [];
        },
        enabled: isSubscribed && !!ticker,
        refetchInterval: isSubscribed ? 5 * 60 * 1000 : undefined
    };
});

// export const gexTickers = [
//     'NVDA',
//     'SPY',
//     // 'SPX',
//     // 'VIX',
//     // 'IWM',
//     'QQQ',
//     'EEM',
//     'TSLA',
//     'AAPL',
//     'HYG',
//     'XLF',
//     'SLV',
//     'AMZN',
//     // 'TLT',
//     'FXI'
// ];
export const gexQAtom = atomWithQuery<GexKeyPoints | undefined>((get) => {
    const screenerRow = get(screenerRowAtom);
    const ticker = screenerRow?.id;
    const hasOptions = screenerRow?.[ScreenerCol.HAS_OPTIONS];
    const isSubscribed = get(authSubscribedAtom);
    const authSessionToken = get(authSessionTokenAtom);
    const hasEnoughOi = (screenerRow?.openInterest ?? 0) > 100000;
    return {
        queryKey: [GEX_QKEY, ticker],
        queryFn: async () => {
            const url = getEndpointUrl({
                endpoint: ServerEndpoint.FETCH_GEX,
                replace: { ticker: ticker! }
            });
            const { data } = await callApi<GexKeyPoints>({
                url,
                requireAuth: true,
                bearerToken: authSessionToken
            });
            const { putWall, callWall } = data ?? {};
            const shouldReturnEmpty =
                !hasEnoughOi ||
                !data ||
                (typeof putWall === 'number' && typeof callWall === 'number' && putWall > callWall);
            if (shouldReturnEmpty) {
                return undefined;
            }
            return data;
        },
        enabled: isSubscribed && !!ticker && !!hasOptions
    };
});

export const supportHistoryQAtom = atomWithQuery<any[] | undefined>((get) => {
    const screenerRow = get(screenerRowAtom);
    const ticker = screenerRow?.id;
    const hasOptions = screenerRow?.[ScreenerCol.HAS_OPTIONS];
    const isSubscribed = get(authSubscribedAtom);
    const authSessionToken = get(authSessionTokenAtom);
    const hasEnoughOi = (screenerRow?.openInterest ?? 0) > 100000;
    return {
        queryKey: [SUPPORT_HISTORY_QKEY, ticker],
        queryFn: async () => {
            const url = getEndpointUrl({
                endpoint: ServerEndpoint.FETCH_SUPPORT_HISTORY,
                replace: { ticker: ticker! }
            });
            const { data } = await callApi<any[]>({
                url,
                requireAuth: true,
                bearerToken: authSessionToken
            });

            return data;
        },
        enabled: isSubscribed && !!ticker && !!hasOptions
    };
});

export const breakoutsQAtom = atomWithQuery<{ breakout_dates: string[] } | undefined>((get) => {
    const screenerRow = get(screenerRowAtom);
    const ticker = screenerRow?.id;
    const isSubscribed = get(authSubscribedAtom);
    const authSessionToken = get(authSessionTokenAtom);
    const interval = get(intervalAtom);
    return {
        queryKey: [BREAKOUTS_QKEY, ticker],
        queryFn: async () => {
            const url = getEndpointUrl({
                endpoint: ServerEndpoint.GET_STOCKS_BREAKOUTS,
                replace: { ticker: ticker! }
            });
            const { data } = await callApi<{ breakout_dates: string[] }>({
                url,
                requireAuth: true,
                bearerToken: authSessionToken
            });

            return data;
        },
        enabled: isSubscribed && !!ticker && interval === StockChartInterval.ONE_DAY
    };
});

export const rawStockDividendsEventsQAtom = atomWithQuery<Array<DividendsEntity>>((get) => {
    const ticker = get(screenerRowAtom)?.id;
    const isSubscribed = get(authSubscribedAtom);
    const authSessionToken = get(authSessionTokenAtom);
    return {
        queryKey: [RAW_STOCK_DIVIDENDS_EVENTS_QKEY, ticker],
        queryFn: async () => {
            if (!isSubscribed || !ticker) {
                return [];
            }
            const url = getEndpointUrl({
                endpoint: ServerEndpoint.GET_STOCKS_EVENTS,
                replace: { ticker },
                query: { event_type: 'dividends' }
            });
            const { data } = await callApi<Array<DividendsEntity>>({
                url,
                requireAuth: true,
                bearerToken: authSessionToken
            });
            return data ?? [];
        },
        enabled: isSubscribed && !!ticker,
        refetchInterval: isSubscribed ? 5 * 60 * 1000 : undefined
    };
});

export const popularTickersQAtom = atomWithQuery<Array<RecentAndPopularTicker>>((get) => {
    const isSubscribed = get(authSubscribedAtom);
    const authSessionToken = get(authSessionTokenAtom);
    return {
        queryKey: [POPULAR_TICKERS_QKEY],
        queryFn: async () => {
            const url = getEndpointUrl({
                endpoint: ServerEndpoint.GET_POPULAR_TICKERS
            });
            const { data } = await callApi<Array<RecentAndPopularTicker>>({
                url: `${url}?limit=20`,
                requireAuth: true,
                bearerToken: authSessionToken
            });
            return data ?? [];
        },
        enabled: isSubscribed
        // refetchInterval: isSubscribed ? 5 * 60 * 1000 : undefined
    };
});

export const recentTickersQAtom = atomWithQuery<Array<ScreenerRecord>>((get) => {
    const isSubscribed = get(authSubscribedAtom);
    const authSessionToken = get(authSessionTokenAtom);
    return {
        queryKey: [RECENT_TICKERS_QKEY],
        queryFn: async () => {
            const url = getEndpointUrl({
                endpoint: ServerEndpoint.GET_RECENT_TICKERS
            });
            const { data } = await callApi<Array<ScreenerRecord>>({
                url: `${url}?limit=5`,
                requireAuth: true,
                bearerToken: authSessionToken
            });
            return data ?? [];
        },
        enabled: isSubscribed
        // refetchInterval: isSubscribed ? 5 * 60 * 1000 : undefined
    };
});

type NewsData = {
    results: PolygonNewsArticle[];
};

export const newsQueryAtom = atomWithQuery<NewsData>((get) => {
    const screenerRow = get(screenerRowAtom);
    const isSubscribed = get(authSubscribedAtom);
    const ticker = screenerRow?.id;
    const authSessionToken = get(authSessionTokenAtom);

    return {
        queryKey: [NEWS_QKEY, ticker],
        queryFn: async () => {
            const url = getEndpointUrl({
                endpoint: ServerEndpoint.GET_STOCKS_NEWS,
                replace: { ticker: ticker! }
            });
            const { data } = await callApi<NewsData>({
                url,
                requireAuth: true,
                bearerToken: authSessionToken
            });
            return data ?? { results: [] };
        },
        enabled: isSubscribed && !!ticker
    };
});

export const screenerRowQAtom = atomWithQuery<ScreenerRecord | undefined>((get) => {
    const ticker = get(localTickerAtom);
    const isSubscribed = get(authSubscribedAtom);

    return {
        queryKey: [SCREENER_ROW_QKEY, ticker],
        queryFn: async () => {
            const { data } = await getScreenerRecordApi(ticker as string);

            return data ?? undefined;
        },
        enabled: isSubscribed && !!ticker,
        refetchInterval: 60000, // 1 minute
        refetchOnWindowFocus: true
    };
});

export const _assumedOptionExpirationsAtom = atomWithStorage<string | null>('assumed-option-expiration', null);
export const assumedOptionExpirationsAtom = atom(
    (get) => {
        const expirations = get(_assumedOptionExpirationsAtom);
        if (!expirations) return null;
        return expirations.split(',');
    },
    (get, set, update: string[]) => {
        set(_assumedOptionExpirationsAtom, update.join(','));
    }
);

export const grokQueryAtom = atomWithQuery<GrokSummaryResponse | undefined>((get) => {
    const isSubscribed = get(authSubscribedAtom);
    const screenerRow = get(screenerRowAtom);
    const ticker = screenerRow?.id;
    const authSessionToken = get(authSessionTokenAtom);
    const supportedTicker = !!(ticker && GROK_AI_TOP_50_TICKERS.includes(ticker));
    return {
        queryKey: ['grok-news', ticker],
        queryFn: async () => {
            const url = getEndpointUrl({
                endpoint: ServerEndpoint.GET_GROK_NEWS,
                replace: { ticker: ticker! }
            });
            const { data } = await callApi<GrokSummaryResponse | undefined>({
                url,
                requireAuth: true,
                bearerToken: authSessionToken
            });

            return data;
        },
        enabled: isSubscribed && supportedTicker
    };
});
