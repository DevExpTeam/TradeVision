import { TOP_5_TICKERS } from '@optionswatch/common';

import {
    ScreenerDataResponse,
    ScreenerRecord,
    ScreenerTickerName,
    ServerEndpoint,
    Watchlist
} from '@optionswatch/common';
import { callApi, getEndpointUrl, getNowEpoch, makeTableApiQuery } from '@optionswatch/utils';
import { keepPreviousData } from '@tanstack/react-query';
import { atom } from 'jotai';
import { atomWithInfiniteQuery, atomWithQuery } from 'jotai-tanstack-query';
import { atomWithStorage } from 'jotai/utils';
import { authSessionTokenAtom } from '../global';
import { screenerSettingsAtom, selectedWatchlistAtom, trendsAiVersionAtom } from './settings';
import { allWatchlistsQAtom, visualizerExpandedWatchlistAtom } from '../watchlist';
import { filterScreenerRows } from '@optionswatch/client/utils/screener';

const tickerNameListAtom = atomWithStorage<Array<ScreenerTickerName> | undefined>('ticker-name-list', undefined);
const tickerNameListExpirationAtom = atomWithStorage<number | undefined>('ticker-name-list-exp', undefined);
export const tickerNameListAggAtom = atom(
    (get) => {
        return {
            tickerNameList: get(tickerNameListAtom),
            tickerNameListExpiration: get(tickerNameListExpirationAtom)
        };
    },
    (_get, set, newValue: Array<ScreenerTickerName>) => {
        set(tickerNameListAtom, newValue);
        const newExp = getNowEpoch(60 * 60);
        set(tickerNameListExpirationAtom, newExp);
    }
);

export const trendsLastUpdatedQAtom = atomWithQuery<number | null>((get) => {
    const trendsAiVersion = get(trendsAiVersionAtom);
    return {
        queryKey: ['trends-last-updated-at'],
        queryFn: async () => {
            const url = getEndpointUrl({
                endpoint: ServerEndpoint.TRENDS_LAST_UPDATED,
                query: { trends_ai_version: trendsAiVersion }
            });
            const { data } = await callApi<number>({
                url,
                requireAuth: false
            });
            return data || null;
        }
    };
});

export const homepageSelectedSymbolAtom = atom<string>(TOP_5_TICKERS[0]);

export const screenerDataQAtom = atomWithInfiniteQuery<{ data: Array<ScreenerRecord>; totalCount: number }>((get) => {
    const paginationSettings = get(screenerSettingsAtom);
    const apiQuery = makeTableApiQuery(paginationSettings);
    const authSessionToken = get(authSessionTokenAtom);
    const selectedWatchlist = get(selectedWatchlistAtom);
    const trendsAIVersion = get(trendsAiVersionAtom);

    const includeWatchlistInQuery = !paginationSettings.globalFilter;

    const url = getEndpointUrl({
        endpoint: ServerEndpoint.FETCH_SCREENER_DATA_AUTH,
        query: apiQuery
    });

    return {
        queryKey: ['screener-data', url, selectedWatchlist, trendsAIVersion],
        queryFn: async ({ pageParam }) => {
            const payload = await callApi<{ rows: Array<ScreenerRecord>; totalCount: number }>({
                url: `${url}${
                    selectedWatchlist && selectedWatchlist !== 'all' && includeWatchlistInQuery
                        ? `&watchlist_id=${selectedWatchlist}`
                        : ''
                }&trends_ai_version=${trendsAIVersion}${(pageParam as number) > 0 ? `&offset=${pageParam}` : ''}`,
                requireAuth: true,
                bearerToken: authSessionToken
            });

            return {
                totalCount: payload.data?.totalCount || 0,
                data: payload.data?.rows ? filterScreenerRows(payload.data.rows) : []
            };
        },
        getNextPageParam: (_lastPage, _allPages, lastPageParam) => Number(lastPageParam) + 30,
        initialPageParam: 0,
        staleTime: 30 * 1000,
        refetchInterval: 30 * 1000,
        placeholderData: keepPreviousData,
        refetchOnWindowFocus: true
    };
});

export const getScreenerDataWithoutSettingsByIdQAtom = (id: Watchlist['id'] | undefined) =>
    atomWithInfiniteQuery((get) => {
        const expandedWatchlistId = get(visualizerExpandedWatchlistAtom);
        const { data: watchlists } = get(allWatchlistsQAtom);
        const currentWatchlist = watchlists?.find((watchlist) => watchlist.id === id);

        const apiQuery = currentWatchlist
            ? makeTableApiQuery({
                  sort: [currentWatchlist.sort],
                  version: 1,
                  limit: 100
              })
            : undefined;
        const url = getEndpointUrl({
            endpoint: ServerEndpoint.FETCH_SCREENER_DATA_AUTH,
            query: apiQuery
        });

        return {
            queryKey: ['screener-data-without-settings', id],
            queryFn: async ({ pageParam }) => {
                const authSessionToken = get(authSessionTokenAtom);

                const { data } = await callApi<ScreenerDataResponse & { totalCount: number }>({
                    url: `${url}&watchlist_id=${id}${(pageParam as number) > 0 ? `&offset=${pageParam}` : ''}`,
                    requireAuth: true,
                    bearerToken: authSessionToken
                });

                return { totalCount: data?.totalCount || 0, data: data?.rows ? filterScreenerRows(data.rows) : [] };
            },
            refetchInterval: expandedWatchlistId === id ? 1000 * 60 * 2 : undefined,
            getNextPageParam: (_lastPage, _allPages, lastPageParam) => Number(lastPageParam) + 100,
            initialPageParam: 0,
            placeholderData: keepPreviousData,
            enabled: !!id
        };
    });
