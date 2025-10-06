import { SubscriptionClientPayload, SubscriptionStatus } from '@optionswatch/common';
import { SubscriptionEntity } from '@optionswatch/entities';
import { StripeService } from './stripe.service';
import _ from 'lodash';
import Stripe from 'stripe';
import { config } from '../configurations';

const envConfig = config();

export async function getAllStripeSubscriptions(stripe: Stripe, customer: Stripe.Customer) {
    try {
        let subscriptions: Stripe.Subscription[] = [];
        let hasMore = true;
        let startingAfter;

        while (hasMore) {
            const result = await stripe.subscriptions.list({
                limit: 100,
                starting_after: startingAfter,
                status: 'all',
                customer: customer?.id
            });
            subscriptions = subscriptions.concat(result.data);
            hasMore = result.has_more;
            startingAfter = result.data[result.data.length - 1]?.id;
        }
        return subscriptions;
    } catch (error) {
        console.error('Error retrieving subscriptions:', error);
        throw error;
    }
}

export async function fetchSyncSubscriptions(stripe: Stripe, customer?: Stripe.Customer) {
    const stripeSubscriptions = await getAllStripeSubscriptions(stripe, customer);
    const activeSubs = stripeSubscriptions.filter((s) => s.status === 'active');
    const trailingSubs = stripeSubscriptions.filter((s) => s.status === 'trialing');
    console.log(`Total subs in stripe: ${stripeSubscriptions.length}`);

    return {
        activeSubs,
        trailingSubs,
        stripeSubscriptions
    };
}

export const isToBeCanceled = (sub: Stripe.Subscription) =>
    sub.cancel_at_period_end && new Date(sub.cancel_at * 1000) > new Date();

export function mapStripeStatusToStatus(subscription: Stripe.Subscription) {
    switch (subscription.status) {
        case 'active':
            // User canceled but now it is active
            if (isToBeCanceled(subscription)) {
                return SubscriptionStatus.TO_BE_CANCELED;
            }
            return SubscriptionStatus.ACTIVE;
        case 'trialing':
            // User wants to cancel when trial finishes
            if (isToBeCanceled(subscription)) {
                return SubscriptionStatus.TO_BE_CANCELED;
            }
            return SubscriptionStatus.TRIALING;
        case 'canceled':
            if (isToBeCanceled(subscription)) {
                return SubscriptionStatus.TO_BE_CANCELED;
            } else {
                return SubscriptionStatus.CANCELED;
            }
        case 'past_due':
            // User payment failed and he canceled
            if (isToBeCanceled(subscription)) {
                return SubscriptionStatus.TO_BE_CANCELED;
            }
            return SubscriptionStatus.FAILED;

        // I handled all existing stripe statuses, but these are not used by our system and maybe even not possible
        case 'unpaid':
        case 'incomplete':
        case 'incomplete_expired':
            return SubscriptionStatus.FAILED;
        default:
            return SubscriptionStatus.EXPIRED;
    }
}

export async function syncStripeAndDB(
    dbSubscriptions: SubscriptionEntity[],
    stripeSubscriptions: Stripe.Subscription[],
    stripeService: StripeService,
    stripe: Stripe
) {
    const databaseMap: Record<string, SubscriptionEntity> = dbSubscriptions.reduce(
        (prev, curr) => ({
            ...prev,
            [curr.id]: curr
        }),
        {}
    );
    const stripeMap: Record<string, Stripe.Subscription> = stripeSubscriptions.reduce(
        (prev, curr) => ({
            ...prev,
            [curr.id]: curr
        }),
        {}
    );

    console.log(`Total subs in DB: ${dbSubscriptions.length}`);

    for (let { id } of dbSubscriptions) {
        const sub = databaseMap[id];
        if (id.includes('_sched_')) {
            const sched = await stripe.subscriptionSchedules.retrieve(id);
            if (!sched.subscription) continue;
            const stripeScheduleSub = await stripe.subscriptions.retrieve(sched.subscription as string);
            id = stripeScheduleSub.id;
            stripeMap[id] = stripeScheduleSub;
        }
        if (id === 'admin') continue;
        console.log(`Process ${id}`);

        const stripeSub = stripeMap[id];

        if (!stripeSub && sub.status !== SubscriptionStatus.CANCELED) {
            // If sub in stripe is not found - it means it was deleted in
            // stripe.service.ts line 280
            sub.status = SubscriptionStatus.CANCELED;
            await stripeService.saveSubscription(sub);
            continue;
        }

        const plan = stripeSub.items.data.map((item) => item.plan)[0];

        const product = await stripe.products.retrieve(plan.product as string);
        const productName = product.name;
        const lastPaid = stripeSub.current_period_start;
        const productId = product.id;

        sub.product_id = productId;
        sub.product_name = productName;
        sub.price_id = plan.id;
        sub.is_free_trial = stripeSub.status === 'trialing';
        sub.expires_at = stripeSub.current_period_end || null;
        sub.last_paid = lastPaid;
        sub.last_payment_failed = _.isNil(lastPaid);
        sub.status = mapStripeStatusToStatus(stripeSub);

        console.log(`Updated ${sub.id}`);

        await stripeService.saveSubscription(sub);
    }
}

export function isSubscriptionExpiringWithinOneDay(validUserSub: SubscriptionClientPayload) {
    if (!validUserSub) return false;
    const now = new Date().getTime();
    const oneDayInMs = 24 * 60 * 60 * 1000;
    const expiresAt = validUserSub.expires_at * 1000;
    return expiresAt - now < oneDayInMs;
}

export const couponConfig = {
    [envConfig.winston3off_coupon]: envConfig.winston3off_coupon_trial,
    [envConfig.days_14_trial_coupon]: envConfig.days_14_trial_coupon_trial,
    [envConfig.days_30_trial_coupon]: envConfig.days_30_trial_coupon_trial
};

export const couponExistingUsersConfig = {
    [envConfig.winston3off_coupon]: envConfig.winston3off_coupon_trial
};
