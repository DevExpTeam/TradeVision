import { ServerEndpoint } from '@optionswatch/common';
import { WatchlistItemType } from '@optionswatch/common';
import { Watchlist } from '@optionswatch/common';
import { getEndpointUrl } from '@optionswatch/utils';
import axios from '../../axios';
import { atom } from 'jotai';
import { atomEffect } from 'jotai-effect';
import { AtomWithQueryResult, atomWithMutation, atomWithQuery, queryClientAtom } from 'jotai-tanstack-query';
import { authSessionTokenAtom } from '../global';
import { getScreenerDataWithoutSettingsByIdQAtom } from '../screener';
import { ScreenerRecord } from '@optionswatch/common';
import { onTickerWatchlistMutate } from './util';
import { FetchNextPageOptions, InfiniteData, InfiniteQueryObserverResult } from '@tanstack/query-core';

const PRIVATE_WATCHLIST_QUERY_KEY = 'private-watchlist';
const ALL_WATCHLIST_QUERY_KEY = 'all-watchlist';

// currently clicked watchlist
export const currentWatchlistAtom = atom<Watchlist | undefined>(undefined);

export const allWatchlistsQAtom = atomWithQuery<Array<Watchlist> | undefined>((get) => ({
    queryKey: [ALL_WATCHLIST_QUERY_KEY],
    queryFn: async () => {
        const authSessionToken = get(authSessionTokenAtom);
        const url = getEndpointUrl({
            endpoint: authSessionToken ? ServerEndpoint.FETCH_WATCHLISTS_AUTH : ServerEndpoint.FETCH_WATCHLISTS_PUBLIC,
            query: { watchlist_type: WatchlistItemType.STOCK, private_only: 'false' }
        });
        const { data } = await axios.get<Array<Watchlist>>(url, {
            headers: { Authorization: `Bearer ${authSessionToken}` }
        });
        if (data) {
            return data.sort((a, b) => a.order - b.order);
        }
        return data;
    },
    enabled: !!get(authSessionTokenAtom)
}));

interface DeleteWatchlistArguments {
    id: Watchlist['id'];
    onSuccess?: () => void;
}
export const deleteWatchlistMAtom = atomWithMutation((get) => ({
    mutationKey: ['delete-watchlist'],
    mutationFn: async ({ id }: DeleteWatchlistArguments) => {
        const authSessionToken = get(authSessionTokenAtom);
        const watchlistId = id || (get(currentWatchlistAtom)?.id ?? '');
        await axios.delete(getEndpointUrl({ endpoint: ServerEndpoint.DELETE_WATCHLIST, params: [watchlistId] }), {
            headers: { Authorization: `Bearer ${authSessionToken}` }
        });
    },
    retry: 3,
    enabled: !!get(authSessionTokenAtom) && !!get(currentWatchlistAtom)?.id,
    onSuccess: (_, { onSuccess }: DeleteWatchlistArguments) => {
        const client = get(queryClientAtom);
        void client.invalidateQueries({ queryKey: [PRIVATE_WATCHLIST_QUERY_KEY] });
        void client.invalidateQueries({ queryKey: [ALL_WATCHLIST_QUERY_KEY] });
        onSuccess?.();
    }
}));

export const bulkUpdateWatchlistMAtom = atomWithMutation((get) => ({
    mutationKey: ['bulk-update-watchlist'],
    mutationFn: async (watchlistArray: Array<Watchlist>) => {
        const authSessionToken = get(authSessionTokenAtom);
        await axios.post(
            getEndpointUrl({ endpoint: ServerEndpoint.UPDATE_WATCHLIST_BULK }),
            { watchlists: watchlistArray.map((r, index) => ({ ...r, order: index + 1 })) },
            {
                headers: { Authorization: `Bearer ${authSessionToken}` }
            }
        );
    },
    retry: 3,
    enabled: !!get(authSessionTokenAtom),
    onSuccess: () => {
        const client = get(queryClientAtom);
        void client.invalidateQueries({ queryKey: [PRIVATE_WATCHLIST_QUERY_KEY] });
        void client.invalidateQueries({ queryKey: [ALL_WATCHLIST_QUERY_KEY] });
    }
}));

export const updateWatchlistMAtom = atomWithMutation((get) => ({
    mutationKey: ['update-watchlist'],
    mutationFn: async (watchlist: Watchlist) => {
        const authSessionToken = get(authSessionTokenAtom);
        await axios.patch(
            getEndpointUrl({ endpoint: ServerEndpoint.UPDATE_WATCHLIST, params: [watchlist.id] }),
            { ...watchlist },
            {
                headers: { Authorization: `Bearer ${authSessionToken}` }
            }
        );
    },
    retry: 3,
    enabled: !!get(authSessionTokenAtom),
    onMutate: (watchlist: Watchlist) => {
        const client = get(queryClientAtom);
        const { data: watchlists } = get(allWatchlistsQAtom);
        if (watchlists) {
            const newWatchlists = [...watchlists];
            const watchlistToChangeIndex = newWatchlists?.findIndex(({ id }) => id === watchlist.id);
            if (watchlistToChangeIndex !== -1) {
                newWatchlists.splice(watchlistToChangeIndex, 1, watchlist);
                client.setQueryData([ALL_WATCHLIST_QUERY_KEY], newWatchlists);

                onTickerWatchlistMutate(watchlist, get);
            }
        }
    },
    onSuccess: (_, watchlist: Watchlist) => {
        const client = get(queryClientAtom);

        void client.invalidateQueries({ queryKey: [PRIVATE_WATCHLIST_QUERY_KEY] });
        void client.invalidateQueries({ queryKey: [ALL_WATCHLIST_QUERY_KEY] });
        void client.invalidateQueries({
            queryKey: ['screener-data-without-settings', watchlist.id],
            refetchType: 'all'
        });
    }
}));

export const createWatchlistMAtom = atomWithMutation((get) => ({
    mutationKey: ['create-watchlist'],
    mutationFn: async ({ name, color }: { name: string; color: string }) => {
        const authSessionToken = get(authSessionTokenAtom);
        return await axios.post(
            getEndpointUrl({ endpoint: ServerEndpoint.CREATE_WATCHLIST }),
            { name: name || 'New Watchlist', type: WatchlistItemType.STOCK, color },
            { headers: { Authorization: `Bearer ${authSessionToken}` } }
        );
    },
    retry: 3,
    enabled: !!get(authSessionTokenAtom),
    onSuccess: () => {
        const client = get(queryClientAtom);
        void client.invalidateQueries({ queryKey: [ALL_WATCHLIST_QUERY_KEY] });
    }
}));

export const watchlistsScreenerDataWithoutSettingsQueriesAtom = atom<
    | {
          rows: ScreenerRecord[];
          watchlistId: string;
          totalCount: any;
          isLoading: boolean;
          fetchNextPage: (options?: FetchNextPageOptions | undefined) => Promise<
              InfiniteQueryObserverResult<
                  InfiniteData<
                      {
                          totalCount: number;
                          data: ScreenerRecord[];
                      },
                      unknown
                  >,
                  Error
              >
          >;
          isRefetching: boolean;
      }[]
    | undefined
>(undefined);

export const getWatchlistsScreenerDataQueriesEAtom = atomEffect((get, set) => {
    const { data, isLoading } = get(allWatchlistsQAtom);

    if (isLoading || !data) return;

    const privateWatchlists = data.filter(({ isPublic }) => !isPublic);
    const screenerDataWithoutSettingsByIdQAtoms = privateWatchlists.map(({ id }) => {
        const { data, isLoading, fetchNextPage, isFetchingNextPage } = get(getScreenerDataWithoutSettingsByIdQAtom(id));
        const screenerRows = data?.pages?.flatMap((page) => page?.data) ?? [];
        const totalCount = data?.pages?.[0]?.totalCount ?? 0;
        return {
            rows: screenerRows,
            watchlistId: id,
            totalCount,
            isLoading,
            fetchNextPage,
            isRefetching: isFetchingNextPage
        };
    });

    set(watchlistsScreenerDataWithoutSettingsQueriesAtom, screenerDataWithoutSettingsByIdQAtoms);
});
