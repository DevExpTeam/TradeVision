import { atom } from 'jotai';
import { atomEffect } from 'jotai-effect';
import { atomWithInfiniteQuery, atomWithQuery, queryClientAtom } from 'jotai-tanstack-query';
import { authSessionTokenAtom } from '../global';
import {
    LatestBreakoutDatesRecord,
    PricePredictionData,
    ScreenerCol,
    ScreenerRecord,
    ServerEndpoint,
    SortDir,
    TrendsAiVersion,
    TrendsAlertTypeA0
} from '@optionswatch/common';
import { callApi, getEndpointUrl, makeTableApiQuery } from '@optionswatch/utils';
import { keepPreviousData } from '@tanstack/query-core';
import { getWidgetChartDataQuery } from '../visualizer';

export const selectedTrendAiCategoryAtom = atom<TrendsAlertTypeA0>(TrendsAlertTypeA0.HOT);
export const prefetchedStocksDataAtom = atom(undefined);
export const prefetchedPricePredictionDataAtom = atom(undefined);
export const selectedBreakoutDateAtom = atom<LatestBreakoutDatesRecord['date'] | null>(null);

export const trendsWidgetStocksDataQueryAtom = atomWithInfiniteQuery<{
    data: Array<ScreenerRecord>;
    totalCount: number;
}>((get) => {
    const authSessionToken = get(authSessionTokenAtom);
    const selectedTicker = get(trendsWidgetSearchedTickerAtom);
    const selectedTrendAiCategory = get(selectedTrendAiCategoryAtom);
    const prefetchedStocksData = get(prefetchedStocksDataAtom);
    const selectedBreakoutDate = get(selectedBreakoutDateAtom);

    const commonPaginationSettings = {
        filterControls: [],
        limit: 20,
        version: 2
    };

    const trendAlertType = selectedTrendAiCategory.toString();

    const defaultStatePaginationSettings = {
        sort: [{ field: ScreenerCol.MARKET_CAP, direction: SortDir.DESC }],
        trendAlertType
    };

    if (selectedTicker) {
        commonPaginationSettings.filterControls.push({
            columnName: 'id',
            operator: 'in',
            query: { lower: selectedTicker, upper: null }
        } as never);
    }

    const apiQuery = makeTableApiQuery({
        ...commonPaginationSettings,
        ...(selectedTicker ? {} : defaultStatePaginationSettings)
    });

    const isBreakout = selectedTrendAiCategory === TrendsAlertTypeA0.BREAKOUT;

    const url =
        isBreakout && !selectedTicker
            ? getEndpointUrl({
                  endpoint: ServerEndpoint.GET_BREAKOUT_SCREENER_DATA,
                  query: { date: selectedBreakoutDate }
              })
            : getEndpointUrl({
                  endpoint: ServerEndpoint.FETCH_SCREENER_DATA_AUTH,
                  query: apiQuery
              });

    const initialData = !selectedTicker && !isBreakout ? prefetchedStocksData?.[selectedTrendAiCategory] : undefined;
    const staleRefetchTime = !selectedTicker ? 30 * 1000 : undefined;
    const trendsAiFilter = !selectedTicker ? '&trends_ai_perf_filter=t' : '';
    return {
        queryKey: ['trends-widget-stocks-data', url],
        queryFn: async ({ pageParam }) => {
            const payload = await callApi<{ rows: Array<ScreenerRecord>; totalCount: number }>({
                url: `${url}${isBreakout ? `${trendsAiFilter}&trends_ai_chart=true` : ``}${
                    (pageParam as number) > 0 ? `&offset=${pageParam}` : ''
                }&trends_ai_version=${TrendsAiVersion.A0}`,
                requireAuth: true,
                bearerToken: authSessionToken
            });

            return ({ ...payload.data, data: payload.data?.rows || [] } || []) as any;
        },
        getNextPageParam: (_lastPage, _allPages, lastPageParam) => Number(lastPageParam) + 20,
        initialPageParam: 0,
        initialData,
        staleTime: staleRefetchTime,
        placeholderData: keepPreviousData,
        retry: 3,
        enabled: !!authSessionToken
    };
});

export const trendsWidgetChartDataQueryAtom = atomWithQuery<PricePredictionData>((get) => {
    const widgetActiveTicker = get(trendsWidgetActiveTickerAtom);
    const authSessionToken = get(authSessionTokenAtom);
    const prefetchedPricePredictionData = get(prefetchedPricePredictionDataAtom);
    const initialData = prefetchedPricePredictionData?.[widgetActiveTicker as string];
    const staleRefetchTime = 30 * 1000;

    const query = getWidgetChartDataQuery(
        widgetActiveTicker as string,
        authSessionToken,
        initialData,
        staleRefetchTime
    );

    return {
        ...query
    };
});

export const trendsBreakoutRecentDatesQueryAtom = atomWithQuery<Array<LatestBreakoutDatesRecord> | undefined>((get) => {
    const authSessionToken = get(authSessionTokenAtom);

    return {
        queryKey: ['breakout-recent-dates'],
        queryFn: async () => {
            const url = getEndpointUrl({
                endpoint: ServerEndpoint.GET_RECENT_BREAKOUT_DATES
            });

            const { data } = await callApi<Array<LatestBreakoutDatesRecord>>({
                url,
                requireAuth: true,
                bearerToken: authSessionToken
            });
            return data?.sort((a, b) => Number(new Date(a.date)) - Number(new Date(b.date)));
        },
        enabled: !!authSessionToken
    };
});

export const trendsBreakoutsQAtom = atomWithQuery<{ breakout_dates: string[] } | undefined>((get) => {
    const ticker = get(trendsWidgetActiveTickerAtom);
    const authSessionToken = get(authSessionTokenAtom);
    return {
        queryKey: ['trends_breakouts', ticker],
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
        enabled: !!ticker
    };
});

export const trendsWidgetSearchedTickerAtom = atom<string | undefined>(undefined);
export const trendsWidgetActiveTickerAtom = atom<string | undefined>(undefined);

export const trendsWidgetActiveTickerEAtom = atomEffect((get, set) => {
    const data = get(trendsWidgetStocksDataQueryAtom)?.data?.pages?.flatMap((page) => page?.data.map((item) => item));
    const searchedTicker = get(trendsWidgetSearchedTickerAtom);
    const widgetActiveTicker = get(trendsWidgetActiveTickerAtom);
    let firstItemId;
    if (data && !data.find(({ id }) => id === widgetActiveTicker)) {
        firstItemId = data[0]?.id;
    }
    if (firstItemId && !searchedTicker) {
        set(trendsWidgetActiveTickerAtom, firstItemId);
    }
});

export const breakoutSelectedDateEAtom = atomEffect((get, set) => {
    const data = get(trendsBreakoutRecentDatesQueryAtom)?.data;

    if (data?.length && !get(selectedBreakoutDateAtom)) {
        set(selectedBreakoutDateAtom, data[data.length - 1].date);
    }
});

export const isSidebarExpandedAtom = atom<boolean>(true);
