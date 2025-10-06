import { ServerEndpoint, TutorialRecord } from '@optionswatch/common';
import { callApi, getEndpointUrl } from '@optionswatch/utils';
import { atom } from 'jotai';
import { atomWithMutation, atomWithQuery } from 'jotai-tanstack-query';
import { authSessionTokenAtom } from '../global';

export const getTutorialsData = async () => {
    const url = getEndpointUrl({
        endpoint: ServerEndpoint.GET_TUTORIALS
    });
    const { data } = await callApi<{ data: Array<TutorialRecord>; count: number }>({
        url,
        requireAuth: false
    });

    return data;
};

export const prefetchedTutorialsDataAtom = atom<{ data: Array<TutorialRecord>; count: number } | undefined>(undefined);

export const tutorialsQAtom = atomWithQuery((get) => {
    const prefetchedTutorialsData = get(prefetchedTutorialsDataAtom);
    const staleRefetchTime = !prefetchedTutorialsData ? 15 * 60 * 1000 : undefined;

    return {
        queryKey: ['tutorials'],
        queryFn: getTutorialsData,
        initialData: prefetchedTutorialsData,
        staleTime: staleRefetchTime
    };
});

export const addToFavoriteMAtom = atomWithMutation((get) => {
    return {
        mutationKey: ['add-to-favorite'],
        mutationFn: async ({ id }: { id: TutorialRecord['id'] }) => {
            const authSessionToken = get(authSessionTokenAtom);
            const url = getEndpointUrl({ endpoint: ServerEndpoint.ADD_TUTORIAL_TO_FAVORITE, replace: { id } });
            await callApi({
                method: 'POST',
                url,
                requireAuth: true,
                bearerToken: authSessionToken
            });
        }
    };
});
