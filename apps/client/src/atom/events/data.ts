import { EconomicsRecord, ServerEndpoint } from '@optionswatch/common';
import { callApi, getEndpointUrl, makeTableApiQuery } from '@optionswatch/utils';
import { atomWithInfiniteQuery, atomWithQuery } from 'jotai-tanstack-query';
import { atomWithStorage } from 'jotai/utils';
import { authSessionTokenAtom } from '../global';
import { keepPreviousData } from '@tanstack/query-core';
import { eventsSettingsAtom } from './settings';

export const viewedEventsAtom = atomWithStorage<Array<EconomicsRecord['id']>>('viewed-events', []);

export const getImportantUpcomingEvents = async (authSessionToken) => {
    const url = getEndpointUrl({
        endpoint: ServerEndpoint.GET_IMPORTANT_UPCOMING_EVENTS
    });

    const { data } = await callApi<{ data: Array<EconomicsRecord>; count: number }>({
        url,
        requireAuth: false,
        bearerToken: authSessionToken
    });

    return data;
};

export const importantUpcomingEventsDataQAtom = atomWithQuery((get) => {
    const authSessionToken = get(authSessionTokenAtom);

    return {
        queryKey: ['important-upcoming-events'],
        queryFn: () => getImportantUpcomingEvents(authSessionToken),
        enabled: !!authSessionToken
    };
});

export const allUpcomingEventsDataQAtom = atomWithInfiniteQuery<{
    data: EconomicsRecord[];
    totalCount: number;
}>((get) => {
    const authSessionToken = get(authSessionTokenAtom);
    const paginationSettings = get(eventsSettingsAtom);
    const apiQuery = makeTableApiQuery(paginationSettings);

    const url = getEndpointUrl({
        endpoint: ServerEndpoint.GET_ALL_UPCOMING_EVENTS,
        query: apiQuery
    });

    return {
        queryKey: ['all-upcoming-events', url],
        queryFn: async ({ pageParam }) => {
            const payload = await callApi<{ data: EconomicsRecord[]; count: number }>({
                url: `${url}${(pageParam as number) > 0 ? `&offset=${pageParam}` : ''}`,
                requireAuth: true,
                bearerToken: authSessionToken
            });

            return { totalCount: payload.data?.count || 0, data: payload.data?.data || [] };
        },
        getNextPageParam: (_lastPage, _allPages, lastPageParam) => Number(lastPageParam) + 30,
        initialPageParam: 0,
        placeholderData: keepPreviousData,
        refetchOnWindowFocus: false,
        enabled: !!authSessionToken,
        refetchInterval: 60 * 1000,
        refetchIntervalInBackground: true
    };
});
