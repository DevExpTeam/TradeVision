import { CommissionValue, ServerEndpoint, TrendAiEmailSetting } from '@optionswatch/common';
import { callApi, getEndpointUrl } from '@optionswatch/utils';
import axios from 'axios';
import { atomWithMutation } from 'jotai-tanstack-query';
import { authSessionTokenAtom } from '../global';

export const changeSataEmailMAtom = atomWithMutation((get) => {
    return {
        mutationKey: ['change-sata-email'],
        mutationFn: async ({ optIn }: { optIn: TrendAiEmailSetting }) => {
            const url = getEndpointUrl({ endpoint: ServerEndpoint.CHANGE_TRENDS_EMAIL });
            return await axios.post<boolean>(
                url,
                { optIn },
                { headers: { Authorization: `Bearer ${get(authSessionTokenAtom)}` } }
            );
        },
        retry: 3,
        enabled: !!get(authSessionTokenAtom)
    };
});

export const updateCommissionMAtom = atomWithMutation((get) => {
    const authSessionToken = get(authSessionTokenAtom);

    return {
        mutationKey: ['update-commission'],
        mutationFn: async ({ commission }: { commission: CommissionValue }) => {
            return callApi<{ success: boolean }>({
                url: getEndpointUrl({ endpoint: ServerEndpoint.UPDATE_COMMISSION }),
                body: { commission },
                method: 'POST',
                bearerToken: authSessionToken,
                requireAuth: true
            });
        },
        retry: 3,
        enabled: !!get(authSessionTokenAtom)
    };
});

export const cancelSubscriptionMAtom = atomWithMutation((get) => {
    return {
        mutationKey: ['cancel-subscriptions'],
        mutationFn: async ({
            customerId,
            oneMonthFree,
            onSuccess
        }: {
            customerId: string;
            oneMonthFree: boolean;
            onSuccess: () => void;
        }) => {
            const url = getEndpointUrl({ endpoint: ServerEndpoint.CANCEL_SUBSCRIPTIONS });
            const authSessionToken = get(authSessionTokenAtom);
            const data = await callApi({
                method: 'POST',
                url,
                body: {
                    customerId,
                    oneMonthFree
                },
                requireAuth: true,
                bearerToken: authSessionToken
            });
            if (data.status === 201) {
                onSuccess?.();
            }
            return data ?? null;
        },
        retry: 3,
        enabled: !!get(authSessionTokenAtom)
    };
});
