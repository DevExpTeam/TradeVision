import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { SubscriptionStatus } from '@optionswatch/common';
import { SubscriptionEntity } from '@optionswatch/entities';
import { StripeService, fetchSyncSubscriptions, mapStripeStatusToStatus } from '@optionswatch/shared';
import { UserService } from '@optionswatch/shared';
import _ from 'lodash';
import Stripe from 'stripe';
import { l, LogType } from '@optionswatch/common';

@Injectable()
export class StripeCronJob {
    private readonly stripe: Stripe;
    constructor(private readonly usersService: UserService, private readonly stripeService: StripeService) {
        this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
            apiVersion: '2022-11-15'
        });
    }

    // Run every day at 9AM and 6PM
    @Cron('0 9,18 * * *')
    async insertStripeSubscriptions() {
        try {
            l(LogType.STRIPE, 'Started InsertStripeSubscriptions cron task');

            const { activeSubs, stripeSubscriptions, trailingSubs } = await fetchSyncSubscriptions(this.stripe);

            const checkInsert = [...activeSubs, ...trailingSubs];
            l(LogType.STRIPE, `Total active subs in stripe: ${checkInsert.length}`);

            // INSERT ABSENT SUBS
            l(LogType.STRIPE, 'Inserting absent subs...');

            for (const stripeSub of checkInsert) {
                const subInDb = await this.stripeService.getSubscriptionFromDb(stripeSub.id);

                if (subInDb) {
                    // console.log(`Subscription ${stripeSub.id} already exists`);
                    continue;
                }
                const customer = await this.stripe.customers.retrieve(stripeSub.customer as string);

                if (customer.deleted) {
                    l(LogType.STRIPE, 'Customer is deleted for this sub');
                    continue;
                } else {
                    const user = await this.usersService.getUserByEmail((customer as any).email);
                    if (!user) continue;
                    const data = await this.stripeService.stripeSubscriptionToDb(stripeSub, user.id);
                    l(LogType.STRIPE, `Subscription ${data.id} (${data.status}) is added to DB`);

                    await this.stripeService.saveSubscription(data as SubscriptionEntity);
                }
            }

            l(LogType.STRIPE, 'Updating existing subs...');

            const dbSubscriptions = await this.stripeService.getAllSubscriptions();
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

            l(LogType.STRIPE, `Total subs in DB: ${dbSubscriptions.length}`);

            for (let { id } of dbSubscriptions) {
                const sub = databaseMap[id];
                if (id.includes('_sched_')) {
                    const sched = await this.stripe.subscriptionSchedules.retrieve(id);
                    if (!sched.subscription) continue;
                    const stripeScheduleSub = await this.stripe.subscriptions.retrieve(sched.subscription as string);
                    id = stripeScheduleSub.id;
                    stripeMap[id] = stripeScheduleSub;
                }
                if (id === 'admin') continue;
                l(LogType.STRIPE, `Process ${id}`);

                const stripeSub = stripeMap[id];

                if (!stripeSub && sub.status !== SubscriptionStatus.CANCELED) {
                    // If sub in stripe is not found - it means it was deleted in
                    // stripe.service.ts line 280
                    sub.status = SubscriptionStatus.CANCELED;
                    await this.stripeService.saveSubscription(sub);
                    continue;
                }

                const plan = stripeSub.items.data.map((item) => item.plan)[0];

                const product = await this.stripe.products.retrieve(plan.product as string);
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

                l(LogType.STRIPE, `Updated ${sub.id}`);

                await this.stripeService.saveSubscription(sub);
            }

            l(LogType.STRIPE, `SUCCESS TIMESTAMP: ${Date.now()}`);
        } catch (e) {
            l(LogType.STRIPE, `ERROR: ${e}`);
            throw e;
        }
    }
}
