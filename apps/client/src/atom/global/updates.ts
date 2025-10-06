import { ServerEndpoint, Update } from '@optionswatch/common';
import { callApi, getEndpointUrl } from '@optionswatch/utils';
import { atomWithMutation, atomWithQuery, queryClientAtom } from 'jotai-tanstack-query';
import { authSessionTokenAtom } from '.';
import axios from 'axios';
import { atomWithStorage } from 'jotai/utils';

export const viewedNotificationsAtom = atomWithStorage<Array<Update['id']>>('viewed-notifications', []);
export const eventNotificationLastTimeViewedAtom = atomWithStorage<string | null>(
    'event-notification-last-time-viewed',
    null
);
export const eventNotificationTooltipClosedAtom = atomWithStorage<string | null>(
    'event-notification-tooltip-last-time-closed',
    null
);

const getUpdates = async (authSessionToken) => {
    const url = getEndpointUrl({
        endpoint: ServerEndpoint.GET_UPDATES
    });

    const { data } = await callApi<{ data: Array<Update>; count: number }>({
        url,
        requireAuth: false,
        bearerToken: authSessionToken
    });

    return data;
};

export const updatesDataQAtom = atomWithQuery((get) => {
    const authSessionToken = get(authSessionTokenAtom);

    return {
        queryKey: ['updates'],
        queryFn: () => getUpdates(authSessionToken),
        enabled: !!authSessionToken,
        refetchInterval: 1000 * 60 * 3 // refetch updates every 3 minutes
    };
});

export const rateUpdatesResourceMAtom = atomWithMutation((get) => {
    return {
        mutationKey: ['rate-updates-resource'],
        mutationFn: async ({
            id,
            is_it_helpful,
            onSuccess
        }: Pick<Update, 'id'> & { onSuccess: () => void; is_it_helpful: boolean }) => {
            const url = getEndpointUrl({ endpoint: ServerEndpoint.RATE_UPDATES_RESOURCE, replace: { id } });
            const data = await axios.post<boolean>(
                url,
                { is_it_helpful },
                { headers: { Authorization: `Bearer ${get(authSessionTokenAtom)}` } }
            );
            if (data.status === 201) {
                onSuccess();
            }
            return data;
        },
        onSuccess: () => {
            const client = get(queryClientAtom);
            void client.invalidateQueries({ queryKey: ['updates'] });
        }
    };
});
