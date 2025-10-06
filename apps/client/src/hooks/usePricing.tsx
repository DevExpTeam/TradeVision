import { useEffect, useState } from 'react';
import _ from 'lodash';
import { useAtom, useSetAtom } from 'jotai';
import getStripe from '@optionswatch/client/stripe';
import { callApi, getEndpointUrl } from '@optionswatch/utils';
import { chosenPriceIdAtom } from '@optionswatch/client/atom/global';
import { CURRENT_TIER_ONE_PRODUCT_NAME, ServerEndpoint } from '@optionswatch/common';
import useAffiliateId from '@optionswatch/client/hooks/useAffiliateId';
import { useSession } from '../context/SessionProvider';
import { useToast } from '../ui';

export function useStripeSubscription() {
    const { authSessionToken, session, userId, customerId } = useSession();
    const [chosenPriceId, setChosenPriceId] = useAtom(chosenPriceIdAtom);
    const [isLoading, setIsLoading] = useState(false);
    const affiliate_id = useAffiliateId();
    const { toast } = useToast();

    useEffect(() => {
        if (_.isNil(chosenPriceId)) return;

        // when user is done registering  and session is loaded then we redirect to stripe
        const redirectToStripe = async () => {
            const url = getEndpointUrl({ endpoint: ServerEndpoint.STRIPE_CREATE_CHECKOUT_SESSION });
            const { data } = await callApi<{
                stripeSessionId?: string;
                usedExistingSubscription?: boolean;
            }>({
                url,
                method: 'POST',
                body: {
                    userId,
                    email: session?.user?.email,
                    customerId,
                    affiliateId: affiliate_id,
                    priceId: chosenPriceId,
                    successUrl: `${window.location.origin}`,
                    cancelUrl: `${window.location.origin}/upgrade`
                },
                bearerToken: authSessionToken,
                requireAuth: true
            });

            const stripeSessionId = data?.stripeSessionId;
            if (data?.usedExistingSubscription && !stripeSessionId) {
                const event = new Event('visibilitychange');
                document.dispatchEvent(event);
                setChosenPriceId(undefined);
                toast({
                    description: `Your ${CURRENT_TIER_ONE_PRODUCT_NAME} subscription is updated. You would not be charged until your current cycle expires.`
                });
                // setSubscriptionUpdatedNotification();
                return;
            }
            const stripe = await getStripe();

            const { error } = await stripe!.redirectToCheckout({
                sessionId: stripeSessionId as string
            });
            // TODO: Better error handling (sentry)
            console.warn(error.message);
            setChosenPriceId(undefined);
        };
        redirectToStripe().catch(console.error);
    }, [chosenPriceId]);

    const navigateToCustomerPortal = async () => {
        try {
            const { data } = await callApi<{ url: string }>({
                url: getEndpointUrl({ endpoint: ServerEndpoint.CREATE_BILLING_PORTAL_SESSION }),
                method: 'POST',
                body: {
                    customerId,
                    returnUrl: `${window.location.origin}`
                },
                bearerToken: authSessionToken,
                requireAuth: true
            });
            const returnUrl = data?.url;
            // TODO: Display error message if no return url
            if (!returnUrl) {
                return;
            }
            window.location.assign(returnUrl);
        } catch {
            // TODO: Display error message if no return url
        }
    };

    return { isLoading, setIsLoading, setChosenPriceId, navigateToCustomerPortal };
}
