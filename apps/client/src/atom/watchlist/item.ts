import { GenericResponse, ServerEndpoint } from '@optionswatch/common';
import { Watchlist, WatchlistItemAddedResponse } from '@optionswatch/common';
import { callApi, getEndpointUrl } from '@optionswatch/utils';
import { atom } from 'jotai';
import { atomWithMutation } from 'jotai-tanstack-query';
import { authSessionTokenAtom } from '../global';
import { currentWatchlistAtom } from './list';
import { AddWatchlistItemArguments, getTickerList, invalidate, onTickerWatchlistMutate } from './util';

export const inputWItemStringAtom = atom<string>('');

export const addWatchlistItemMAtom = atomWithMutation((get) => {
    const watchlistId = get(currentWatchlistAtom)?.id ?? '';
    return {
        mutationKey: ['add-watchlist-item'],
        mutationFn: async ({ id, tickerString }: AddWatchlistItemArguments) => {
            const inputString = tickerString || get(inputWItemStringAtom);
            const authSessionToken = get(authSessionTokenAtom);
            const itemList = getTickerList(inputString);
            const url = getEndpointUrl({
                endpoint: ServerEndpoint.ADD_WATCHLIST_ITEMS,
                query: { watchlist_id: id || watchlistId }
            });
            return await callApi<WatchlistItemAddedResponse>({
                url,
                method: 'PUT',
                body: { stockSymbolArray: itemList },
                requireAuth: true,
                bearerToken: authSessionToken
            });
        },
        retry: 3,
        enabled: !!get(authSessionTokenAtom),
        onMutate: (watchlist: AddWatchlistItemArguments) => {
            onTickerWatchlistMutate(watchlist, get);
        },
        onSuccess: (
            { data }: GenericResponse<WatchlistItemAddedResponse>,
            { id, onSuccess }: AddWatchlistItemArguments
        ) => {
            invalidate(id, watchlistId, get);
            onSuccess?.(data?.data);
        },
        onError: (_, { id }: AddWatchlistItemArguments) => {
            invalidate(id, watchlistId, get);
        }
    };
});

type DeleteWatchlistItemArguments = {
    id?: Watchlist['id'];
    item_id: string;
    onSuccess?: () => void;
};
export const deleteWatchlistItemMAtom = atomWithMutation((get) => {
    const watchlistId = get(currentWatchlistAtom)?.id ?? '';
    return {
        mutationKey: ['remove-watchlist-item'],
        mutationFn: async ({ id, item_id }: DeleteWatchlistItemArguments) => {
            const authSessionToken = get(authSessionTokenAtom);
            const url = getEndpointUrl({
                endpoint: ServerEndpoint.DELETE_WATCHLIST_ITEM,
                replace: { watchlist_id: id || watchlistId, item_id }
            });

            return await callApi({ url, method: 'DELETE', requireAuth: true, bearerToken: authSessionToken });
        },
        retry: 3,
        enabled: !!get(authSessionTokenAtom),
        onMutate: (watchlist: DeleteWatchlistItemArguments) => {
            onTickerWatchlistMutate({ id: watchlist.id, tickerString: watchlist.item_id }, get, true);
        },
        onSuccess: (_, { id, onSuccess }: DeleteWatchlistItemArguments) => {
            invalidate(id, watchlistId, get);
            onSuccess?.();
        },
        onError: (_, { id }: DeleteWatchlistItemArguments) => {
            invalidate(id, watchlistId, get);
        }
    };
});

export const visualizerExpandedWatchlistAtom = atom<Watchlist['id'] | undefined>(undefined);
