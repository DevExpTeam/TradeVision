import { Injectable } from '@nestjs/common';
import { MailService } from '../mail';
import { InjectRepository } from '@nestjs/typeorm';
import { UserEntity } from '@optionswatch/entities';
import { Repository } from 'typeorm';
import { SubscriptionStatus } from '@optionswatch/common';
import { isSubscriptionValid } from '@optionswatch/utils';
import { StripeService } from '../stripe';
import { RewardfulApiService } from '../rewardfulApi';

@Injectable()
export class RewardfulService {
    constructor(
        @InjectRepository(UserEntity)
        public userRepository: Repository<UserEntity>,
        private readonly mailService: MailService,
        private readonly stripeService: StripeService,
        private readonly rewardfulApiService: RewardfulApiService
    ) {}

    async addRewardulUserToList(firstName: string, lastName: string, email: string) {
        await this.mailService.upsertContact(email, { partner: 'true', sendAffiliateMessage: 'false' });
        return await this.mailService.addUserToList(email, firstName, lastName);
    }

    private async updateUserInfo(userId: string, referId: string, referLink: string) {
        await this.userRepository.update(userId, { referId, referLink });
    }

    private async getAffiliateById(userId: string, cReferId: string, isUserDataExists: boolean) {
        try {
            const response = await this.rewardfulApiService.getAffiliateById(cReferId);
            const { visitors, leads, conversions, commission_stats, id: referId, links } = response;
            const paymentInfo = commission_stats?.currencies?.USD || {};
            const referLink = links?.[0]?.url;

            if (!isUserDataExists) {
                await this.updateUserInfo(userId, referId, referLink);
            }

            return {
                userReferralLink: referLink,
                userReferralId: referId,
                visitors,
                leads,
                conversions,
                paid: paymentInfo.paid.cents !== 0 ? (paymentInfo.paid.cents / 100).toFixed(2) : '0.00',
                pending: paymentInfo.unpaid.cents !== 0 ? (paymentInfo.unpaid.cents / 100).toFixed(2) : '0.00',
                total: paymentInfo.total.cents !== 0 ? (paymentInfo.total.cents / 100).toFixed(2) : '0.00',
                message: 'ok'
            };
        } catch (error: any) {
            console.log('error', error.response?.data);
            throw new Error(`Error fetching affiliate: ${error.response?.statusText || error.message}`);
        }
    }

    async createGetAffiliate(userId: string) {
        let firstName;
        let lastName;

        try {
            const user = await this.userRepository.findOne({
                where: { id: userId },
                relations: ['subscriptions']
            });

            if (user.referId) {
                return await this.getAffiliateById(user.id, user.referId, true);
            } else {
                const referIdRewardful = await this.rewardfulApiService.getAffiliateByEmail(user.email);
                const currentReferId = referIdRewardful?.data?.[0]?.id || '';
                if (currentReferId) {
                    return await this.getAffiliateById(user.id, currentReferId, false);
                }
            }

            const currentSubscription = user.subscriptions?.find(
                (s) =>
                    [SubscriptionStatus.ACTIVE, SubscriptionStatus.TO_BE_CANCELED].includes(
                        s.status as SubscriptionStatus
                    ) && isSubscriptionValid(s)
            );

            if (currentSubscription?.customer_id) {
                try {
                    const customerInfo = await this.stripeService.getCustomerInfoById(currentSubscription.customer_id);

                    const [fN, ...lastNameParts] = customerInfo.name.trim().split(' ');
                    firstName = fN;
                    lastName = lastNameParts.length > 0 ? lastNameParts.join(' ') : firstName;
                } catch (err) {
                    firstName = user.email;
                    lastName = user.email;
                }
            } else {
                firstName = user.email;
                lastName = user.email;
            }

            const response = await this.rewardfulApiService.createAffiliate(firstName, lastName, user.email, '');

            const referId = response.id;
            const referLink = response.links[0].url;

            await this.updateUserInfo(userId, referId, referLink);

            return {
                userReferralLink: referLink,
                userReferralId: referId,
                visitors: 0,
                leads: 0,
                conversions: 0,
                paid: '0.00',
                pending: '0.00',
                total: '0.00',
                message: 'ok'
            };
        } catch (error: any) {
            console.log('error', error.response?.data);
            throw new Error(`Error creating affiliate: ${error.response?.data?.message || error.message}`);
        }
    }
}
