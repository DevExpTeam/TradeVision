import {
    ScreenerRecord,
    ServerEndpoint,
    SortDir,
    Watchlist,
    WatchlistItemAddedResponse,
    WatchlistSort,
    WatchlistSortOption
} from '@optionswatch/common';
import { Getter } from 'jotai';
import { queryClientAtom } from 'jotai-tanstack-query';
import { allWatchlistsQAtom } from './list';
import {
    getScreenerDataWithoutSettingsByIdQAtom,
    screenerDataQAtom,
    screenerSettingsAtom,
    selectedWatchlistAtom,
    tickerNameListAggAtom,
    trendsAiVersionAtom
} from '../screener';
import { getEndpointUrl, makeTableApiQuery } from '@optionswatch/utils';
import { InfiniteData } from '@tanstack/query-core';

export type AddWatchlistItemArguments = {
    id?: Watchlist['id'];
    tickerString?: string;
    onSuccess?: (resData: WatchlistItemAddedResponse['data'] | undefined) => void;
    revalidateTickerData?: boolean;
};

const CURRENT_WATCHLIST_SYMBOL_QUERY_KEY = 'selected-watchlist-symbols';

export const sortWatchlistItems = (sort: WatchlistSort, data: ScreenerRecord[]) => {
    const clientSortOptions = {
        [WatchlistSortOption.NAME]: (data) => data.sort((a, b) => (b.name > a.name ? 1 : -1)),
        [WatchlistSortOption.ID]: (data) => data.sort((a, b) => (b.id > a.id ? 1 : -1)),
        [WatchlistSortOption.CURRENT_CHANGE]: (data) => data.sort((a, b) => b.percentChange - a.percentChange),
        [WatchlistSortOption.MARKET_CAP]: (data) =>
            data.sort((a, b) => {
                if (a.marketCap === null) {
                    return 1;
                } else if (b.marketCap === null) {
                    return -1;
                }
                return b.marketCap - a.marketCap;
            }),
        [WatchlistSortOption.CURRENT_PRICE]: (data) => data.sort((a, b) => b.stockPriceCurrent - a.stockPriceCurrent)
    };
    if (sort.direction === SortDir.DESC) {
        return clientSortOptions[sort.field](data);
    } else {
        return clientSortOptions[sort.field](data).reverse();
    }
};

export const onTickerWatchlistMutate = async (
    watchlist: AddWatchlistItemArguments & { sort?: WatchlistSort },
    get: Getter,
    isDeleting?: boolean
) => {
    const client = get(queryClientAtom);
    // Cancel any outgoing refetches
    // (so they don't overwrite our optimistic update)
    await client.cancelQueries({ queryKey: ['screener-data'], type: 'all' });
    await client.cancelQueries({ queryKey: ['screener-data-without-settings'], type: 'all' });

    const { data: watchlists } = get(allWatchlistsQAtom);
    const watchlistToChange = watchlists?.find(({ id }) => id === watchlist.id);

    // screener table tickers data
    const paginationSettings = get(screenerSettingsAtom);
    const apiQuery = makeTableApiQuery(paginationSettings);
    const selectedWatchlist = get(selectedWatchlistAtom);
    const trendsAIVersion = get(trendsAiVersionAtom);
    const url = getEndpointUrl({
        endpoint: ServerEndpoint.FETCH_SCREENER_DATA_AUTH,
        query: apiQuery
    });
    const screenerDataKey = ['screener-data', url, selectedWatchlist, trendsAIVersion];
    const screenerData = get(screenerDataQAtom);
    // all fetched rows at the moment
    const screenerRows = [...(screenerData?.data?.pages?.flatMap((page) => page?.data) ?? [])];

    // mutation in the screener table inside watchlist popup
    if (screenerRows.length) {
        const tickerToChangeIndex = screenerRows.findIndex(({ id }) => id === watchlist.tickerString);
        const tickerToChange = { ...screenerRows[tickerToChangeIndex] };

        if (tickerToChangeIndex !== -1 && watchlistToChange) {
            if (watchlistToChange && tickerToChange?.watchlistIdArr) {
                const tickerInWatchlistIndex = tickerToChange.watchlistIdArr?.findIndex(
                    ({ watchlistId }) => watchlistId === watchlistToChange.id
                );
                if (tickerInWatchlistIndex === -1) {
                    tickerToChange.watchlistIdArr.push({
                        watchlistId: watchlistToChange.id,
                        color: watchlistToChange.color as string
                    });
                } else {
                    tickerToChange.watchlistIdArr.splice(tickerInWatchlistIndex, 1);
                }
                client.setQueryData(screenerDataKey, (old) => old);
            }
        }
    }

    // mutation inside watchlist modal
    const screenerDataQueryAtom = getScreenerDataWithoutSettingsByIdQAtom(watchlistToChange?.id);
    const { data } = get(screenerDataQueryAtom);
    const watchlistScreenerRows = [...(data?.pages?.flatMap((page) => page?.data) ?? [])];

    const { tickerNameList } = get(tickerNameListAggAtom);

    if (watchlistScreenerRows) {
        const watchlistTickerToChangeIndex = watchlistScreenerRows.findIndex(({ id }) => id === watchlist.tickerString);
        const newRows = [...watchlistScreenerRows];

        if (watchlistTickerToChangeIndex !== -1) {
            if (isDeleting) {
                newRows.splice(watchlistTickerToChangeIndex, 1);
            }
        } else {
            const tickersArrayToMutate = watchlist.tickerString?.split(',');

            // supports multiple tickers to add
            const tickersToAdd = tickerNameList?.filter(
                ({ id }) => tickersArrayToMutate?.includes(id) && !newRows.find((item) => item.id === id)
            );
            if (tickersToAdd?.length) {
                // save as ScreenerRecord because we need only id and name inside the watchlist modal
                newRows.push(...(tickersToAdd as ScreenerRecord[]));
            }
        }

        // we need to sort data and transform it to inifinite query structure
        if (watchlistToChange) {
            const screenerDataWithoutSettingsKey = ['screener-data-without-settings', watchlistToChange.id];
            const pagesAmount = Math.ceil(watchlistScreenerRows.length / 100);
            const infiniteQueryStructureRows: InfiniteData<
                {
                    totalCount: number;
                    data: ScreenerRecord[];
                },
                unknown
            > = { pageParams: [], pages: [] };

            const watchlistSort = watchlist.sort || watchlistToChange.sort;
            const sortedItems = watchlistSort ? sortWatchlistItems(watchlistSort, newRows) : newRows;
            for (let i = 0; i < pagesAmount; i++) {
                infiniteQueryStructureRows.pageParams.push(i * 100);
                infiniteQueryStructureRows.pages.push({
                    totalCount: sortedItems.length,
                    data: sortedItems.slice(i * 100, (i + 1) * 100)
                });
            }

            client.setQueryData(screenerDataWithoutSettingsKey, infiniteQueryStructureRows);
        }
    }
};

export const invalidate = (id: AddWatchlistItemArguments['id'], watchlistId: Watchlist['id'], get: Getter) => {
    const client = get(queryClientAtom);
    void client.invalidateQueries({ queryKey: [CURRENT_WATCHLIST_SYMBOL_QUERY_KEY, watchlistId] });
    void client.invalidateQueries({ queryKey: ['screener-data'] });
    void client.invalidateQueries({ queryKey: ['screener-data-without-settings', id], refetchType: 'all' });
};

export const getTickerList = (inputString: AddWatchlistItemArguments['tickerString']) =>
    inputString
        ?.split(/[,\n\s+]/)
        .filter((item) => !!item)
        .map((item) => item.trim().toUpperCase());
