import { Banner } from '@optionswatch/client/components/common/banner';

import { SubscriptionStatus } from '@optionswatch/common';
import { useStripeSubscription } from '@optionswatch/client/hooks/usePricing';
import { useSession } from '@optionswatch/client/context/SessionProvider';

import { ReactComponent as CrownIcon } from '../../../../public/images/crown.svg';
import { ReactComponent as WarningIcon } from '../../../../public/images/warning.svg';

export const SubscriptionBanner = () => {
    const { subStatus } = useSession();

    const { navigateToCustomerPortal } = useStripeSubscription();

    const isFailed = subStatus === SubscriptionStatus.FAILED;

    return (
        <Banner
            variant={isFailed ? 'warning' : 'primary'}
            Icon={isFailed ? <WarningIcon /> : <CrownIcon />}
            content={
                isFailed
                    ? 'The latest payment failed. Please visit "Update Payment Method" to update your payment method'
                    : 'Subscribe now for a 7-day risk-free trial to access Live Data, Dark Pool Trades, Chance of Profit and more'
            }
            buttonLink={isFailed ? '#' : '/upgrade'}
            buttonText={isFailed ? 'Update Payment Method' : 'Subscribe for $19.99/month'}
            onClick={isFailed ? navigateToCustomerPortal : () => {}}
        />
    );
};
