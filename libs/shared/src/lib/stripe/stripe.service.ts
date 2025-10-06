/// <reference types="stripe-event-types" />
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ProductName, SubscriptionStatus } from '@optionswatch/common';
import { SubscriptionEntity, UserEntity } from '@optionswatch/entities';
import { isSubscriptionValid, mapSubcriptionsStatus } from '@optionswatch/utils';
import _ from 'lodash';
import Stripe from 'stripe';
import { Repository } from 'typeorm';
import { config } from '../configurations';
import { MailService } from '../mail';
import { MixpanelService } from '../mixpanel';
import { RewardfulApiService } from '../rewardfulApi';
import { UserService } from '../user';
import { couponConfig, couponExistingUsersConfig, isSubscriptionExpiringWithinOneDay } from './sync-stripe.utils';
import { OneSignalService } from '../oneSignal';
import { FacebookPixelService } from '../facebookPixel';

const envConfig = config();

@Injectable()
export class StripeService {
    private stripe: Stripe;
    constructor(
        @InjectRepository(SubscriptionEntity)
        private subscriptionsRepository: Repository<SubscriptionEntity>,
        @InjectRepository(UserEntity)
        private userRepository: Repository<UserEntity>,
        private readonly userService: UserService,
        private readonly mailSerivce: MailService,
        private readonly facebookPixelSerivce: FacebookPixelService,
        private readonly mixpanelService: MixpanelService,
        private readonly oneSignalService: OneSignalService,
        private readonly rewardfulApiService: RewardfulApiService
    ) {
        this.stripe = new Stripe(envConfig.stripeSecretKey, {
            apiVersion: '2022-11-15'
        });
    }

    async createBillingPortalSession(args: { customerId: string; userId: string; returnUrl: string }) {
        const user = await this.userService.getUser(args.userId);
        let configurationId;
        const validUserSub = user.subscriptions.find((s) =>
            [SubscriptionStatus.ACTIVE, SubscriptionStatus.TRIALING, SubscriptionStatus.TO_BE_CANCELED].includes(
                s.status
            )
        );

        if (validUserSub && validUserSub.status === SubscriptionStatus.TRIALING) {
            configurationId = envConfig.stripeProducts.trialBillingConfigurationId;
        } else if (
            validUserSub &&
            isSubscriptionExpiringWithinOneDay(validUserSub) &&
            this.isPremiumSub(validUserSub.price_id)
        ) {
            configurationId = envConfig.stripeProducts.stripeImmediateCancelBillingConfigurationId;
        } else if (validUserSub && this.isFoundersSub(validUserSub.price_id)) {
            configurationId = envConfig.stripeProducts.foundersBillingConfigurationId;
        } else if (validUserSub && this.isPremiumSub(validUserSub.price_id)) {
            configurationId = envConfig.stripeProducts.premiumBillingConfigurationId;
        }

        const session = await this.stripe.billingPortal.sessions.create({
            customer: args.customerId,
            configuration: configurationId,
            return_url: args.returnUrl
        });
        return { url: session.url };
    }

    async cancelSubscriptions(args: { customerId: string; userId: string; oneMonthFree: boolean }) {
        const user = await this.userService.getUser(args.userId);
        const validUserSub = user.subscriptions.find((s) =>
            [SubscriptionStatus.ACTIVE, SubscriptionStatus.TRIALING].includes(s.status)
        );

        if (!validUserSub) {
            throw new Error('No valid subscriptions found');
        }

        const [subscriptions, trialingSubscriptions] = await Promise.all([
            this.stripe.subscriptions.list({
                customer: args.customerId,
                status: 'active',
                expand: ['data']
            }),
            this.stripe.subscriptions.list({
                customer: args.customerId,
                status: 'trialing',
                expand: ['data']
            })
        ]);

        const allRelevantSubscriptions = [...subscriptions.data, ...trialingSubscriptions.data];

        for (const subscription of allRelevantSubscriptions) {
            const isValidSubscription = user?.subscriptions?.find((sub) => sub.id === validUserSub.id);

            if (isValidSubscription && args.oneMonthFree) {
                if (!user.free_month_granted) {
                    const currentPeriodEnd = validUserSub?.expires_at
                        ? validUserSub.expires_at
                        : Math.floor(Date.now() / 1000);

                    const newTrialEnd = currentPeriodEnd + 30 * 24 * 60 * 60;

                    await this.stripe.subscriptions.update(subscription.id, {
                        trial_end: newTrialEnd,
                        proration_behavior: 'none'
                    });

                    await this.userRepository.update(user.id, {
                        free_month_granted: true
                    });
                }
            } else if (subscription.schedule) {
                try {
                    const schedule = await this.stripe.subscriptionSchedules.retrieve(subscription.schedule as string);
                    await this.stripe.subscriptionSchedules.release(schedule.id);
                    if (isSubscriptionExpiringWithinOneDay(validUserSub)) {
                        await this.stripe.subscriptions.del(subscription.id);
                    } else {
                        await this.stripe.subscriptions.update(subscription.id, {
                            cancel_at_period_end: true
                        });
                    }
                } catch (error: any) {
                    throw new Error('Failed to cancel subscription');
                }
            } else {
                try {
                    if (isSubscriptionExpiringWithinOneDay(validUserSub)) {
                        await this.stripe.subscriptions.del(subscription.id);
                    } else {
                        await this.stripe.subscriptions.update(subscription.id, {
                            cancel_at_period_end: true
                        });
                    }
                } catch (error: any) {
                    throw new Error('Failed to cancel subscription');
                }
            }
        }
        return { success: true };
    }

    async getCustomerIdFromEmail(email: string) {
        const customer = await this.stripe.customers.list({ email });
        return customer.data[0]?.id;
    }

    async getCustomerInfoById(customerId: string): Promise<any> {
        return await this.stripe.customers.retrieve(customerId);
    }

    async deleteCustomer(customer_id: string) {
        await this.stripe.customers.del(customer_id);
    }

    private isFoundersSub(priceId: string) {
        const foundersTierPriceIds = [
            envConfig.stripeProducts.foundersMonthlyPriceId,
            envConfig.stripeProducts.foundersYearlyPriceId
        ];
        const isFounders = foundersTierPriceIds.includes(priceId);

        return isFounders;
    }

    private isPremiumSub(priceId: string) {
        const premiumTierPriceIds = [
            envConfig.stripeProducts.premiumMonthlyPriceId,
            envConfig.stripeProducts.premiumYearlyPriceId
        ];
        const isPremium = premiumTierPriceIds.includes(priceId);

        return isPremium;
    }

    async createCheckoutSession(args: {
        userId: string;
        customerId?: string;
        email: string;
        priceId: string;
        successUrl: string;
        cancelUrl: string;
        affiliateId: string;
        taxAmountToCollect?: number;
        preTaxAmount?: number;
        taxCountry?: Stripe.Checkout.SessionCreateParams.ShippingAddressCollection.AllowedCountry;
        coupon: string;
        fbclid: string;
        fbp: string;
    }): Promise<{
        stripeSessionId?: string;
        usedExistingSubscription?: boolean;
        error?: string;
    }> {
        let taxRate = 0;
        let taxId = '';
        const {
            userId,
            email,
            customerId,
            priceId,
            successUrl,
            cancelUrl,
            affiliateId,
            taxAmountToCollect = '',
            preTaxAmount = '',
            taxCountry = '',
            coupon = '',
            fbclid = '',
            fbp = ''
        } = args;
        const rawExistingSubscriptionArray = await this.subscriptionsRepository.find({
            where: { userId }
        });

        if (taxAmountToCollect && preTaxAmount) {
            taxRate = (taxAmountToCollect / preTaxAmount) * 100;

            taxRate = parseFloat(taxRate.toFixed(2));
            taxId = await this.createTaxRate(taxRate, 'Tax');
        }

        const isFounders = this.isFoundersSub(priceId);
        const existingValidSubscriptionArray = rawExistingSubscriptionArray.filter(isSubscriptionValid);

        // User does not have valid subscriptions and wants to buy founders tier
        if (isFounders && !existingValidSubscriptionArray.length) {
            return {
                error: 'You are not allowed to use this subsciprtion type'
            };
        }

        // If there's a valid subscription, return then just use the existing subscription
        // Valid sub = active or trialing or to be canceled but not expired
        if (existingValidSubscriptionArray.length) {
            const hasValidSub = existingValidSubscriptionArray.some((existingSub) => {
                const isValid = [
                    SubscriptionStatus.ACTIVE,
                    SubscriptionStatus.TRIALING,
                    SubscriptionStatus.TO_BE_CANCELED
                ].includes(existingSub.status as SubscriptionStatus);

                return isValid;
            });
            if (hasValidSub) {
                return { usedExistingSubscription: true };
            } else if (isFounders) {
                return {
                    error: 'You are not allowed to use this subsciprtion type'
                };
            }
        }

        let trialConfig: { trial_period_days: number } | undefined = undefined;
        const firstTimeSubscribe = _.isNil(rawExistingSubscriptionArray) || rawExistingSubscriptionArray.length == 0;
        if (firstTimeSubscribe) {
            const user = await this.userRepository.findOne({
                where: { id: userId }
            });
            if (coupon && couponConfig[coupon] && !user.coupon) {
                trialConfig = { trial_period_days: couponConfig[coupon] };
            } else if (user.flags?.numTrialDays > 0) {
                trialConfig = { trial_period_days: user.flags?.numTrialDays };
            } else if (envConfig.defaultNumTrialDays > 0) {
                trialConfig = {
                    trial_period_days: envConfig.defaultNumTrialDays
                };
            }
        }

        const metadata: Record<string, string> = {
            userId: userId,
            promo: coupon,
            fbclid,
            fbp
        };

        try {
            const basePayload: Stripe.Checkout.SessionCreateParams = {
                mode: 'subscription',
                currency: 'usd',
                subscription_data: trialConfig,
                line_items: [{ price: priceId, quantity: 1, ...(taxId ? { tax_rates: [taxId] } : {}) }],
                success_url: successUrl,
                cancel_url: cancelUrl,
                metadata,
                // automatic_tax: { enabled: true },
                // allow_promotion_codes: firstTimeSubscribe,
                consent_collection: {
                    terms_of_service: 'required'
                }
            };

            try {
                if (affiliateId) {
                    const referralData = await this.rewardfulApiService.getAffiliateByEmail(email);

                    const referralId = referralData?.data?.[0]?.id || '';

                    if (referralId !== affiliateId) {
                        basePayload.client_reference_id = affiliateId;
                    }
                }
            } catch (error) {
                console.error('Error while handling affiliate logic:', error);
            }

            let payload: Stripe.Checkout.SessionCreateParams;
            if (!customerId) {
                const fetchedCustomerId = await this.getCustomerIdFromEmail(email);
                if (fetchedCustomerId) {
                    payload = { ...basePayload, customer: fetchedCustomerId };
                } else {
                    payload = { ...basePayload, customer_email: email };
                }
            } else {
                payload = { ...basePayload, customer: customerId };
            }

            if (taxCountry) {
                payload.shipping_address_collection = {
                    allowed_countries: [taxCountry]
                };
            }

            const response = await this.stripe.checkout.sessions.create(payload);
            return { stripeSessionId: response.id };
        } catch (err) {
            throw new Error('Checkout is not available at this time. Please try again later.');
        }
    }

    async handleCancelSubscription(stripeEvent: Stripe.DiscriminatedEvent) {
        if (stripeEvent.type === 'customer.subscription.deleted') {
            const subscription = stripeEvent.data.object;
            const subscriptionId = subscription.id;
            try {
                const subscription = await this.subscriptionsRepository.findOne({
                    where: {
                        id: subscriptionId
                    },
                    relations: ['user']
                });

                const fbclid = subscription.user.fbclid;
                const fbp = subscription.user.fbp;

                if (!subscription) {
                    throw new Error('Subscription not found');
                }
                if (
                    [
                        SubscriptionStatus.ACTIVE,
                        SubscriptionStatus.TO_BE_CANCELED,
                        SubscriptionStatus.TRIALING
                    ].includes(subscription.status as SubscriptionStatus)
                ) {
                    this.mixpanelService.track('Cancel subscription', {
                        distinct_id: subscription.userId,
                        'Subscription status': subscription.status
                    });
                    this.mixpanelService.sendAnalytics(
                        'Cancel subscription',
                        subscription.user.email,
                        subscription.user.name
                    );
                }
                subscription.status = SubscriptionStatus.CANCELED;
                await this.subscriptionsRepository.save(subscription);
                await this.updateContactSubscriptionData(subscription);
                if (fbclid) {
                    const user = subscription.user;
                    await this.facebookPixelSerivce.trackEvent(
                        'CancelSubscription',
                        { name: user.name, email: user.email, phone: user.phone },
                        fbclid,
                        fbp
                    );
                    await this.updateUserMetaData(subscription.userId, { fbclid: null, fbp: null });
                }
            } catch (e) {
                console.error(`CANCEL SUB ERROR: ${e}`);
            }
        }
    }

    async handleSubscriptionUpdateEvent(stripeEvent: Stripe.DiscriminatedEvent) {
        if (stripeEvent.type === 'customer.subscription.updated') {
            const stripeSub = stripeEvent.data.object;
            const subscriptionId = stripeSub.id;
            try {
                const existingSub = await this.subscriptionsRepository.findOne({
                    where: {
                        id: subscriptionId
                    },
                    relations: ['user']
                });
                if (!existingSub) throw new Error('Subscription not found');
                const activeOrTrialStatus = existingSub.is_free_trial
                    ? SubscriptionStatus.TRIALING
                    : SubscriptionStatus.ACTIVE;
                // If Stripe webhook event has `cancel_at_period_end` set to true, then set the subscription status to TO_BE_CANCELED
                existingSub.status = stripeSub.cancel_at_period_end
                    ? SubscriptionStatus.TO_BE_CANCELED
                    : activeOrTrialStatus;

                // Update important fields. Needed also when user upgrades a plan
                const plan = stripeSub.items.data.map((item) => item.plan)[0];
                const product = await this.stripe.products.retrieve(plan.product as string);
                const lastPaid = stripeSub.current_period_start;
                // Add 48 hours to the expiration date
                const expiresAt = stripeSub.current_period_end || null;

                Object.assign(existingSub, {
                    id: subscriptionId,
                    // We need to update price_id, product_id and product_name as when user changes plan this field are different!
                    product_id: product.id,
                    price_id: plan.id,
                    product_name: product.name,
                    expires_at: expiresAt,
                    last_paid: lastPaid,
                    last_payment_failed: _.isNil(lastPaid)
                });

                await this.subscriptionsRepository.save(existingSub);
                await this.updateContactSubscriptionData(existingSub);
            } catch (e) {
                console.error(`UPDATE SUB ERROR: ${e}`);
                return { error: true };
            }
        }
    }

    async handleInvoicePaidEvent(stripeEvent: Stripe.DiscriminatedEvent) {
        if (stripeEvent.type === 'invoice.paid') {
            const invoice = stripeEvent.data.object;
            const existingSubscription = await this.subscriptionsRepository.findOne({
                where: { id: invoice.subscription as string },
                relations: ['user']
            });
            if (!existingSubscription) return;
            const fbclid = existingSubscription.user.fbclid;
            const fbp = existingSubscription.user.fbp;
            existingSubscription.last_payment_failed = false;
            existingSubscription.last_paid = invoice.created;
            existingSubscription.attempt_count = 0;
            existingSubscription.next_scheduled_attempt = null;
            existingSubscription.expires_at = invoice.lines.data[invoice.lines.data.length - 1].period.end;
            existingSubscription.is_free_trial = invoice.amount_due === 0;
            existingSubscription.status =
                invoice.amount_due === 0 ? SubscriptionStatus.TRIALING : SubscriptionStatus.ACTIVE;

            await this.subscriptionsRepository.save(existingSubscription);

            await this.updateContactSubscriptionData(existingSubscription);

            if (fbclid) {
                const user = existingSubscription.user;
                await this.facebookPixelSerivce.trackEvent(
                    invoice.amount_due === 0 ? 'StartTrial' : 'BuySubscription',
                    { name: user.name, email: user.email, phone: user.phone },
                    fbclid,
                    fbp
                );
                if (invoice.amount_due !== 0) {
                    await this.updateUserMetaData(existingSubscription.userId, { fbclid: null, fbp: null });
                }
            }
        }
    }

    private async updateUserMetaData(
        userId: string,
        metaData: Partial<{ fbclid: string; fbp: string; coupon: string }>
    ) {
        try {
            await this.userRepository.update(userId, metaData);
        } catch (err) {
            console.error('Error updating user metadata:', err);
        }
    }

    private async updateContactSubscriptionData(subscription: SubscriptionEntity) {
        const userId = subscription?.userId;
        const user = await this.userRepository.findOne({
            where: { id: userId },
            relations: ['subscriptions']
        });

        const subscriptionData = await this.userService.mapUserWithSubscriptionData(user as any);
        await this.mixpanelService.setPeople(userId, {
            $email: user.email,
            subscription_status: mapSubcriptionsStatus[subscriptionData.status] || subscriptionData.status,
            ...user
        });
        await this.mailSerivce.upsertContact(subscriptionData.email, subscriptionData, true);
        if (user) {
            await this.oneSignalService.updateUserByExternalId(
                user.id,
                user.email,
                user.name || 'none',
                subscriptionData
            );
        }
    }

    async handleCheckoutSessionCompletedEvent(stripeEvent: Stripe.DiscriminatedEvent) {
        if (stripeEvent.type === 'checkout.session.completed') {
            const session = stripeEvent.data.object;
            const customerId = session.customer as string;
            const isFreeTrial = session.amount_total === 0;

            const subscription = await this.stripe.subscriptions.retrieve(session.subscription as string);
            const lastPaid = subscription.current_period_start;
            // Add 48 hours to the expiration date
            const expiresAt = subscription.current_period_end || null;
            const plan = subscription.items.data.map((item) => item.plan)[0];
            const product = await this.stripe.products.retrieve(plan.product as string);
            const productName = product.name;
            const productId = product.id;
            const userId = session.metadata?.userId;
            const promoCode = session.metadata?.promo;
            const fbclid = session.metadata?.fbclid;
            const coupon = session.metadata?.promo;
            const fbp = session.metadata?.fbp;
            const subscriptionId = session.subscription as string;

            const user = await this.userRepository.findOne({
                where: { id: userId },
                relations: ['subscriptions']
            });

            if (user?.subscriptions?.length > 0) {
                this.mixpanelService.track('Resubscribe', {
                    distinct_id: user.id
                });
                this.mixpanelService.sendAnalytics('Resubscribe', user.email, user.name);
            } else {
                this.mixpanelService.track('Subscribe', {
                    distinct_id: user.id
                });
                this.mixpanelService.sendAnalytics('Subscribe', user.email, user.name);
            }

            if (session.client_reference_id) {
                user.affiliateId = session.client_reference_id;
            }
            await this.userRepository.save(user);

            // TODO: handle when fields are missing // expiresAt
            const record = this.subscriptionsRepository.create({
                id: subscriptionId,
                product_id: productId,
                price_id: plan.id,
                product_name: productName,
                userId,
                promo: promoCode,
                expires_at: expiresAt,
                last_paid: lastPaid,
                last_payment_failed: _.isNil(lastPaid),
                customer_id: customerId,
                is_free_trial: isFreeTrial,
                status: isFreeTrial ? SubscriptionStatus.TRIALING : SubscriptionStatus.ACTIVE
            });
            await this.subscriptionsRepository.save(record);
            const existingUser = await this.userRepository.findOne({
                where: { id: userId }
            });
            if (existingUser) {
                await this.updateContactSubscriptionData(record);
                const isPaidEmailSent = await this.userService.getPaidEmailSent(existingUser.email);
                if (!isPaidEmailSent) {
                    // TODO: Uncomment this when the email is ready
                    // await this.mailSerivce.sendPaidEmail(existingUser.email);
                    // Set paid email sent to true so they don't get the same email again if there are more than 1 webhook events sent
                    await this.userService.setPaidEmailSent(existingUser.email, true);
                }
                const updatePayload: Record<string, any> = {};

                if (coupon) {
                    updatePayload.coupon = coupon;
                }

                if (fbclid) {
                    updatePayload.fbclid = fbclid ?? '';
                    updatePayload.fbp = fbp ?? '';
                }

                if (Object.keys(updatePayload).length > 0) {
                    await this.updateUserMetaData(userId, updatePayload);
                }
            } else {
                throw new Error('User not found');
            }
        }
    }

    async applyCouponCodeActiveUser({ coupon, userId }) {
        const additionalDays = couponExistingUsersConfig[coupon];

        if (!additionalDays) {
            return { success: false, message: 'Coupon is invalid' };
        }

        const user = await this.userService.getUser(userId);

        const validUserSub = user.subscriptions.find((s) =>
            [SubscriptionStatus.ACTIVE, SubscriptionStatus.TRIALING].includes(s.status)
        );

        if (!validUserSub) {
            return { success: false, message: 'No active subscription found' };
        }

        const tenDaysFromTodayUnix = Math.floor(Date.now() / 1000) + 10 * 24 * 60 * 60;

        const isTrialValid =
            validUserSub.status === SubscriptionStatus.TRIALING && validUserSub.expires_at <= tenDaysFromTodayUnix;

        const isActiveWithoutCoupon = validUserSub.status !== SubscriptionStatus.TRIALING && !user.coupon;

        const isAllowApplyCode = isTrialValid || isActiveWithoutCoupon;

        if (!isAllowApplyCode) {
            return { success: false, message: 'Not allowed for this user' };
        }

        const currentPeriodEnd = validUserSub.expires_at;
        const newTrialEnd = currentPeriodEnd + additionalDays * 24 * 60 * 60;

        await this.stripe.subscriptions.update(validUserSub.id, {
            trial_end: newTrialEnd,
            proration_behavior: 'none'
        });

        await this.updateUserMetaData(userId, { coupon });

        return { success: true, message: 'Coupon successfully applied' };
    }

    async handleInvoicePaymentFailedEvent(stripeEvent: Stripe.DiscriminatedEvent) {
        if (stripeEvent.type === 'invoice.payment_failed') {
            const invoice = stripeEvent.data.object;
            const existingSubscription = await this.subscriptionsRepository.findOne({
                where: { id: invoice.subscription as string },
                relations: ['user']
            });
            if (!existingSubscription) return;
            existingSubscription.attempt_count = invoice.attempt_count;
            existingSubscription.next_scheduled_attempt = invoice.next_payment_attempt;
            existingSubscription.last_payment_failed = true;
            if (invoice.attempt_count > 1 && invoice.next_payment_attempt === null) {
                // Cancels a customer's subscription immediately. The customer will not be charged again for the subscription.
                await this.stripe.subscriptions.del(existingSubscription.id);
                existingSubscription.status = SubscriptionStatus.CANCELED;
            } else {
                existingSubscription.status = SubscriptionStatus.FAILED;
            }
            await this.subscriptionsRepository.save(existingSubscription);
            await this.updateContactSubscriptionData(existingSubscription);
        }
    }

    async updateSubscriptionToMonthly(subscriptionId: string) {
        const existingSubscription = await this.subscriptionsRepository.findOne({ where: { id: subscriptionId } });
        if (existingSubscription) {
            const subscription = await this.stripe.subscriptions.retrieve(subscriptionId);
            const currentPlan = subscription.items.data[0];
            if (currentPlan.plan.interval !== 'year') {
                return { status: false, msg: 'Subscription is already monthly' };
            }

            //Refund calculation
            const currentPeriodEnd = subscription.current_period_end;
            const currentPeriodStart = subscription.current_period_start;
            const now = Math.floor(Date.now() / 1000);
            const remainingTime = currentPeriodEnd - now;
            const totalPeriodTime = currentPeriodEnd - currentPeriodStart;
            let refundAmount = Math.floor((remainingTime / totalPeriodTime) * currentPlan.price.unit_amount);

            //New price Id defenition
            const productId =
                typeof currentPlan.price.product === 'string'
                    ? currentPlan.price.product
                    : (currentPlan.price.product as Stripe.Product).id;
            const product = (await this.stripe.products.retrieve(productId)).name;
            let newPriceId = '';
            if (product == ProductName.FOUNDERS_TIER) {
                newPriceId = envConfig.stripeProducts.foundersMonthlyPriceId;
            } else if (product == ProductName.PREMIUM_TIER) {
                newPriceId = envConfig.stripeProducts.premiumMonthlyPriceId;
            } else {
                return { status: false, msg: 'Tier is not founders or premium' };
            }

            // Refund invoice creation
            if (subscription.latest_invoice) {
                const invoice = await this.stripe.invoices.retrieve(subscription.latest_invoice as string);
                if (invoice.status === 'paid' && invoice.payment_intent) {
                    const amountPaid = invoice.amount_paid;
                    if (amountPaid < refundAmount) {
                        refundAmount = amountPaid;
                    }
                    const paymentIntent = invoice.payment_intent as string;
                    await this.stripe.refunds.create({
                        payment_intent: paymentIntent,
                        amount: refundAmount
                    });
                }
            }
            //Subscription update
            await this.stripe.subscriptions.update(subscriptionId, {
                cancel_at_period_end: false,
                proration_behavior: 'create_prorations',
                items: [
                    {
                        id: currentPlan.id,
                        deleted: true
                    },
                    {
                        price: newPriceId,
                        quantity: 1
                    }
                ]
            });
            existingSubscription.price_id = newPriceId;
            await this.subscriptionsRepository.save(existingSubscription);
            return { status: true, msg: 'Subscription is successfully updated' };
        }
        return { status: false, msg: 'Subscription not found' };
    }

    async updateSubscriptionWebhook(args: { sig: string; buf: Buffer }) {
        const { sig, buf } = args;
        const webhookSecret = process.env.STRIPE_WEBHOOK_SIGNING_SECRET;
        if (!sig) throw new Error('No signature found');
        if (!webhookSecret) throw new Error('No webhook secret found');
        const stripeEvent = this.stripe.webhooks.constructEvent(buf, sig, webhookSecret) as Stripe.DiscriminatedEvent;
        const created = stripeEvent?.created;

        const eventCreatedDate = created ? new Date(created * 1000) : null;

        const skipStartDate = new Date('2025-02-05T00:00:00Z');
        const skipEndDate = new Date('2025-02-11T03:00:36Z');

        if (eventCreatedDate && eventCreatedDate >= skipStartDate && eventCreatedDate <= skipEndDate) {
            console.log('Received event with old data timestamp:, skipping', stripeEvent);
            return { success: true, skipped: true };
        }

        await this.handleInvoicePaidEvent(stripeEvent);
        await this.handleCheckoutSessionCompletedEvent(stripeEvent);
        await this.handleInvoicePaymentFailedEvent(stripeEvent);
        await this.handleSubscriptionUpdateEvent(stripeEvent);
        await this.handleCancelSubscription(stripeEvent);

        // update sendgrid contacts data about subscription here
    }

    async createSubscriptionWebhook(args: { sig: string; buf: Buffer }) {
        const { sig, buf } = args;
        const webhookSecret = process.env.STRIPE_WEBHOOK_SIGNING_ONCREATE_SECRET;
        if (!sig) throw new Error('No signature found');
        if (!webhookSecret) throw new Error('No webhook secret found');
        const stripeEvent = this.stripe.webhooks.constructEvent(buf, sig, webhookSecret) as Stripe.DiscriminatedEvent;
        if (stripeEvent.type === 'customer.subscription.created') {
            const subscription = stripeEvent.data.object as Stripe.Subscription;
            const customer = await this.stripe.customers.retrieve(subscription.customer as string);
            const user = await this.userService.getUserByEmail((customer as any).email);

            if (!user) throw new Error('No user found');
            const res = await this.stripeSubscriptionToDb(subscription, user.id);
            await this.subscriptionsRepository.save(res);
        }
        // update sendgrid contacts data about subscription here
    }

    async createManualSubscription(userEmail: string) {
        const user = await this.userService.getUserByEmail(userEmail, ['subscriptions']);
        if (!user) throw new Error('No user found');

        const allRelevantSubscriptions = user.subscriptions;

        for (const subscription of allRelevantSubscriptions) {
            try {
                await this.updateSubscriptionStatus(subscription.id, SubscriptionStatus.CANCELED);

                const existingSubscription = await this.stripe.subscriptions.retrieve(subscription.id);

                if (existingSubscription) {
                    await this.stripe.subscriptions.update(subscription.id, { cancel_at_period_end: true });
                }
            } catch (error) {
                console.log(`Skipping invalid or non-existent subscription with ID: ${subscription.id}`);
                continue;
            }
        }

        const fiveYearsFromNow = Math.floor(Date.now() / 1000) + 5 * 365 * 24 * 60 * 60;

        const subscription = {
            id: `manual_${Date.now()}`,
            product_id: 'admin',
            price_id: 'admin',
            product_name: ProductName.ADMIN_TIER,
            userId: user.id,
            expires_at: fiveYearsFromNow,
            last_paid: Math.floor(Date.now() / 1000),
            last_payment_failed: false,
            customer_id: null,
            is_free_trial: false,
            status: SubscriptionStatus.ACTIVE,
            createdAt: Math.floor(Date.now() / 1000),
            updatedAt: Math.floor(Date.now() / 1000)
        };

        await this.subscriptionsRepository.save(subscription);
    }

    async updateSubscriptionEmail({ userId, email }: { userId: string; email: string }) {
        const customersArray = await this.subscriptionsRepository
            .createQueryBuilder('customers')
            .where({ userId })
            .distinctOn(['customer_id'])
            .getMany();

        for (const customer of customersArray) {
            await this.stripe.customers.update(customer.customer_id, { email });
        }
    }

    async updateSubscriptionStatus(id: string, status: SubscriptionStatus) {
        await this.subscriptionsRepository.update({ id }, { status });
    }

    async getSubscriptionFromDb(id: string) {
        return this.subscriptionsRepository.findOne({ where: { id } });
    }

    async stripeSubscriptionToDb(sub: Stripe.Subscription, userId: string): Promise<Partial<SubscriptionEntity>> {
        const plan = sub.items.data.map((item) => item.plan)[0];
        const product = await this.stripe.products.retrieve(plan.product as string);
        const productName = product.name;
        const productId = product.id;
        const expiresAt = sub.current_period_end || null;
        const lastPaid = sub.current_period_start;
        const isFreeTrial = sub.status === 'trialing';
        // TODO: handle when fields are missing // expiresAt
        return {
            id: sub.id,
            product_id: productId,
            price_id: plan.id,
            product_name: productName,
            userId,
            expires_at: expiresAt,
            last_paid: lastPaid,
            last_payment_failed: _.isNil(lastPaid),
            customer_id: sub.customer as string,
            is_free_trial: isFreeTrial,
            status: isFreeTrial ? SubscriptionStatus.TRIALING : SubscriptionStatus.ACTIVE,
            createdAt: sub.created,
            updatedAt: Math.floor(Date.now() / 1000)
        };
    }

    async saveSubscription(sub: SubscriptionEntity) {
        return this.subscriptionsRepository.save(sub);
    }

    async getAllSubscriptions(userId?: string) {
        if (userId) {
            return this.subscriptionsRepository.find({ where: { userId } });
        }
        return this.subscriptionsRepository.find();
    }

    async createTaxRate(taxRate: number, display_name: string) {
        const response = await this.stripe.taxRates.create({
            display_name: display_name,
            percentage: taxRate,
            inclusive: false
        });

        return response.id;
    }
}
