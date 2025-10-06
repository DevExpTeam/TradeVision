import {Injectable} from '@nestjs/common';
import {InjectRepository} from '@nestjs/typeorm';
import {SubscriptionEntity} from '@optionswatch/entities';
import {MoreThan, Repository} from 'typeorm';
import {PlatformTransaction, ProductName, SubscriptionStatus} from '@optionswatch/common';
import * as crypto from 'crypto';
import {RestoreMobileSubscription, RevenueCatEvent} from './interfaces';

@Injectable()
export class IAPService {
    constructor(
        @InjectRepository(SubscriptionEntity)
        private subscriptionsRepository: Repository<SubscriptionEntity>,
    ) {}

    async findExistingMobileSubscription(originalTransactionId: string, store: string, userId: string): Promise<SubscriptionEntity> {
        let subscription = await this.subscriptionsRepository.findOne({
            where: { mobile_subscription_id: originalTransactionId },
            relations: ['user'],
        })

        if (!subscription) {
            subscription = await this.subscriptionsRepository.findOne({
                where: {
                    platform_transaction: store === 'APP_STORE' ? PlatformTransaction.IOS : PlatformTransaction.ANDROID,
                    userId,
                    mobile_subscription_id: '',
                },
                relations: ['user'],
            });
        }

        return subscription;
    }

    async restoreMobileSubscription(
        data: {sub: RestoreMobileSubscription; customerInfo: any},
        userId: string
    ): Promise<{ status: 'success' | 'failed'; message: string }> {
        const sub = data.sub;
        const customerInfo = data.customerInfo;
        console.log(`restoreMobileSubscription, ${JSON.stringify(sub)}`);
        console.log(`restoreMobileSubscriptionCustomerInfo, ${JSON.stringify(customerInfo)}`)
        const now = Math.floor(Date.now() / 1000);
        const expiredDate = Math.floor(sub.expiration_date / 1000);
        const existingSubscription = await this.subscriptionsRepository.findOne({
            where: {
                price_id: sub.product_id,
                platform_transaction:
                    sub.platform === PlatformTransaction.IOS
                        ? PlatformTransaction.IOS
                        : PlatformTransaction.ANDROID,
                userId,
                expires_at: MoreThan(now),
            },
            relations: ['user'],
        });

        console.log(`existingSubscription, ${existingSubscription}`);

        if (existingSubscription || expiredDate < now) {
            return { status: 'failed', message: 'Active subscription already exists' };
        }

        let status: SubscriptionStatus = SubscriptionStatus.ACTIVE;

        if (sub.is_trial) {
            status = SubscriptionStatus.TRIALING;
        } else if (sub.is_to_be_canceled) {
            status = SubscriptionStatus.TO_BE_CANCELED;
        }

        const raw = `${userId}_${sub.product_id}_${sub.purchase_date}_${sub.expiration_date}`;
        const hash = crypto.createHash('sha256').update(raw).digest('hex');

        const subscription = {
            id: `sub_${hash}`,
            product_id: 'premium',
            price_id: sub.product_id,
            product_name: ProductName.PREMIUM_TIER,
            userId,
            expires_at: Math.floor(sub.expiration_date / 1000),
            last_paid: Math.floor(sub.purchase_date / 1000),
            last_payment_failed: false,
            is_free_trial: sub.is_trial,
            status,
            mobile_transaction_id: '',
            mobile_subscription_id: '',
            mobile_transaction_receipt: '',
            platform_transaction: sub.platform,
            createdAt: now,
            updatedAt: now,
        };

        await this.subscriptionsRepository.save(subscription);

        return { status: 'success', message: 'Subscription successfully restored' };
    }

    async handleInvoiceMobilePaidEvent(event: RevenueCatEvent) {
        if (event.type === 'INITIAL_PURCHASE') {
            const isTrial = event.period_type === 'TRIAL';
            const isIOS = event.store === 'APP_STORE';
            const subscription = {
                id: `sub_${event.original_transaction_id}`,
                product_id: 'premium',
                price_id: event.product_id,
                product_name: ProductName.PREMIUM_TIER,
                userId: event.app_user_id,
                expires_at: Math.floor(event.expiration_at_ms / 1000),
                last_paid: Math.floor(event.purchased_at_ms / 1000),
                last_payment_failed: false,
                is_free_trial: isTrial,
                status: isTrial ? SubscriptionStatus.TRIALING : SubscriptionStatus.ACTIVE,
                mobile_transaction_id: event.transaction_id,
                mobile_subscription_id: event.original_transaction_id,
                mobile_transaction_receipt: '',
                platform_transaction: isIOS ? PlatformTransaction.IOS : PlatformTransaction.ANDROID,
                createdAt: Math.floor(event.purchased_at_ms / 1000),
                updatedAt: Math.floor(event.purchased_at_ms / 1000),
            };
            await this.subscriptionsRepository.save(subscription);
        }
    }

    async handleSubscriptionMobileUpdateEvent(event: RevenueCatEvent) {
        if (event.type === 'RENEWAL') {
            const existingSubscription = await this.findExistingMobileSubscription(event?.original_transaction_id, event.store, event.original_app_user_id);
            if (!existingSubscription) return;
            existingSubscription.mobile_transaction_id = event.transaction_id;
            existingSubscription.mobile_subscription_id = event.original_transaction_id;
            existingSubscription.status = SubscriptionStatus.ACTIVE;
            existingSubscription.last_paid = Math.floor(event.purchased_at_ms / 1000),
            existingSubscription.expires_at = Math.floor(event.expiration_at_ms / 1000),
            existingSubscription.has_queued_subscription_change = false;
            existingSubscription.last_payment_failed = false;
            await this.subscriptionsRepository.save(existingSubscription);
        }
    }

    async handleSubscriptionProductUpdateEvent(event: RevenueCatEvent) {
        if (event.type === 'PRODUCT_CHANGE') {
            const existingSubscription = await this.findExistingMobileSubscription(event?.original_transaction_id, event.store, event.original_app_user_id);
            if (!existingSubscription) return;
            existingSubscription.price_id = event.new_product_id;
            existingSubscription.has_queued_subscription_change = true;
            existingSubscription.mobile_transaction_id = event.transaction_id;
            existingSubscription.mobile_subscription_id = event.original_transaction_id;
            await this.subscriptionsRepository.save(existingSubscription);
        }
    }


    async handleToBeCancelMobileSubscription(event: RevenueCatEvent) {
        if (event.type === 'CANCELLATION') {
            const existingSubscription = await this.findExistingMobileSubscription(event?.original_transaction_id, event.store, event.original_app_user_id);
            if (!existingSubscription) return;
            existingSubscription.status = SubscriptionStatus.TO_BE_CANCELED;
            existingSubscription.expires_at = Math.floor(event.expiration_at_ms / 1000);
            existingSubscription.mobile_transaction_id = event.transaction_id;
            existingSubscription.mobile_subscription_id = event.original_transaction_id;
            await this.subscriptionsRepository.save(existingSubscription);
        }
    }

    async handleCancelMobileSubscription(event: RevenueCatEvent) {
        if (event.type === 'EXPIRATION') {
            const existingSubscription = await this.findExistingMobileSubscription(event?.original_transaction_id, event.store, event.original_app_user_id);
            if (!existingSubscription) return;
            existingSubscription.status = SubscriptionStatus.CANCELED;
            existingSubscription.expires_at = Math.floor(event.expiration_at_ms / 1000);
            existingSubscription.mobile_transaction_id = event.transaction_id;
            existingSubscription.mobile_subscription_id = event.original_transaction_id;
            await this.subscriptionsRepository.save(existingSubscription);
        }
    }

    async handleUncancelSubscription(event: RevenueCatEvent) {
        if (event.type === 'UNCANCELLATION') {
            const existingSubscription = await this.findExistingMobileSubscription(event?.original_transaction_id, event.store, event.original_app_user_id);
            if (!existingSubscription) return;

            existingSubscription.status = SubscriptionStatus.ACTIVE;
            existingSubscription.has_queued_subscription_change = false;
            existingSubscription.mobile_transaction_id = event.transaction_id;
            existingSubscription.mobile_subscription_id = event.original_transaction_id;
            await this.subscriptionsRepository.save(existingSubscription);
        }
    }

    async handleBillingIssue(event: RevenueCatEvent) {
        if (event.type === 'BILLING_ISSUE') {
            const existingSubscription = await this.findExistingMobileSubscription(event?.original_transaction_id, event.store, event.original_app_user_id);
            if (!existingSubscription) return;

            existingSubscription.last_payment_failed = true;
            existingSubscription.status = SubscriptionStatus.FAILED;
            existingSubscription.mobile_transaction_id = event.transaction_id;
            existingSubscription.mobile_subscription_id = event.original_transaction_id;
            await this.subscriptionsRepository.save(existingSubscription);
        }
    }

    async updateSubscriptionMobileWebhook(event: RevenueCatEvent) {
        console.log(`decodeSubscriptionPayload, ${JSON.stringify(event)}`)
        if (!event) throw new Error('No event found');
        await this.handleInvoiceMobilePaidEvent(event);
        await this.handleSubscriptionMobileUpdateEvent(event);
        await this.handleSubscriptionProductUpdateEvent(event)
        await this.handleToBeCancelMobileSubscription(event);
        await this.handleCancelMobileSubscription(event);
        await this.handleUncancelSubscription(event);
        await this.handleBillingIssue(event);
    }
}
