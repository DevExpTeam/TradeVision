import { MixpanelSubStatus, SubscriptionStatus } from '@optionswatch/common';

export const mapSubcriptionsStatus = (status: SubscriptionStatus) => {
    const mixpanelStatusMapper: { [key in SubscriptionStatus]?: MixpanelSubStatus } = {
        [SubscriptionStatus.TRIALING]: 'free_trial',
        [SubscriptionStatus.ACTIVE]: 'active_paid',
        [SubscriptionStatus.CANCELED]: 'churned'
    };

    return mixpanelStatusMapper[status];
};
