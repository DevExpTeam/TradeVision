import { ProductName, SUBSCRIPTION_TIER_MAPPING, SubscriptionStatus } from '@optionswatch/common';
import { SubscriptionClientPayload } from '@optionswatch/common';
import { type SubscriptionEntity } from '@optionswatch/entities';
import { getDaysInSeconds, getNowEpoch } from '../common';

export const isSubscriptionValid = (subscription?: SubscriptionEntity | SubscriptionClientPayload) => {
    if (!subscription) {
        return false;
    }
    const epochNow = getNowEpoch();
    return (subscription?.expires_at ?? 0) >= epochNow;
};

export const getMostRecentSubscriptionIfExists = (subscriptions?: Array<SubscriptionClientPayload>) => {
    // We always want to return the most recent subscription if it exists, even if it's expired
    // The edge case is the user has a valid subscription but it's not the most recent one
    if (!subscriptions || subscriptions.length === 0) {
        return undefined;
    }
    // const validSubscriptions = subscriptions.filter(isSubscriptionValid);
    // if (validSubscriptions.length > 0) {
    //     return validSubscriptions[0];
    // }
    // Sort by created_at to get the most recent subscription
    return subscriptions.sort((a, b) => b.created_at - a.created_at)[0];
};

export function validateTier(productName: ProductName, minEligibleTier: number) {
    return SUBSCRIPTION_TIER_MAPPING[productName] >= minEligibleTier;
}

export function isActiveOrTrialingSub(sub: SubscriptionStatus) {
    return (
        sub === SubscriptionStatus.ACTIVE ||
        sub === SubscriptionStatus.TRIALING ||
        sub === SubscriptionStatus.TO_BE_CANCELED
    );
}

export function validateSubscription(sub: SubscriptionClientPayload, minEligibleTier: number) {
    return !sub.is_expired && validateTier(sub.product_name, minEligibleTier) && isActiveOrTrialingSub(sub.status);
}

export function validateSubscriptionArray(subArray: Array<SubscriptionClientPayload>, minEligibleTier: number) {
    for (const sub of subArray) {
        if (validateSubscription(sub, minEligibleTier)) {
            return true;
        }
    }
    return false;
}
