import { BadGatewayException, Injectable } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import {
    CommissionValue,
    EmailTokenExpires,
    EmailTokenReferer,
    IPagination,
    MASTER_PASSWORD_REDIS_KEY,
    PlatformTransaction,
    ProductName,
    Role,
    SubscriptionClientPayload,
    SubscriptionStatus,
    TRENDS_AI_VERSIONS_CONFIG,
    TrendAiEmailSetting,
    TRANSFORM_PRODUCT_TO_GOAT_ACADEMY_FORMAT
} from '@optionswatch/common';
import {
    AccountEntity,
    DrawingsEntity,
    JoinUsersToWatchlistEntity,
    JoinWatchlistToScreenerEntity,
    SendgridUserFields,
    SessionEntity,
    SubscriptionEntity,
    UserEntity,
    UsersEmailTokenEntity,
    VerificationTokenEntity,
    WatchlistEntity
} from '@optionswatch/entities';
import {
    calculateSkip,
    generatePassword,
    getEpochFromStartEndDates,
    getUUID,
    isSubscriptionValid,
    randomNumber,
    redisGet,
    redisSet,
    standardizeEmail,
    validateSubscriptionArray
} from '@optionswatch/utils';
import crypto from 'crypto';
import Redis from 'ioredis';
import moment from 'moment';
import Stripe from 'stripe';
import { Between, DataSource, In, MoreThan, Repository } from 'typeorm';
import { config } from '../configurations';
import {
    AccountLoginDTO,
    AdapaterAccountDTO,
    AdapterUserPartialDTO,
    AdapterUserWithoutIdDTO,
    CheckAccountExistsDTO,
    CheckUserCreateWithoutPasswordDTO,
    ConfirmBindingEmailDTO,
    CreateFindPasswordVerificationCodeDTO,
    CreateSessionDTO,
    FindPasswordDTO,
    ProviderProviderAccountDTO,
    RegisterDto,
    ResetPasswordAuthorizedDTO,
    ResetPasswordDTO,
    // SetResetBoundEmailDTO,
    SetResetBoundEmailWithoutConfirmationDTO,
    UpdateSessionDTO,
    UpdateUserSurveyDataDTO,
    UseVerificationTokenDTO,
    VeirfyFindPasswordVerificationCodeDTO,
    VerificationTokenDTO,
    VerifyResetEmailVerficationCodeDTO
} from '../dto/user.dto';
import { FirebaseService } from '../firebase';
import { MailService } from '../mail';
import { MixpanelService } from '../mixpanel';
import { OneSignalService } from '../oneSignal';

const envConfig = config();

@Injectable()
export class UserService {
    private stripe: Stripe;
    private readonly redis: Redis;

    constructor(
        @InjectRepository(UserEntity)
        private userRepository: Repository<UserEntity>,
        @InjectRepository(AccountEntity)
        private accountRepository: Repository<AccountEntity>,
        @InjectRepository(SessionEntity)
        private sessionRepository: Repository<SessionEntity>,
        @InjectRepository(VerificationTokenEntity)
        private verificationTokenRepository: Repository<VerificationTokenEntity>,
        @InjectRepository(UsersEmailTokenEntity)
        private usersEmailTokenRepository: Repository<UsersEmailTokenEntity>,
        @InjectDataSource() private readonly dataSource: DataSource,
        private readonly mailService: MailService,
        private readonly oneSignalService: OneSignalService,
        private readonly firebaseService: FirebaseService,
        private readonly mixpanelService: MixpanelService
    ) {
        this.stripe = new Stripe(envConfig.stripeSecretKey, {
            apiVersion: '2022-11-15'
        });
        this.redis = new Redis(envConfig.redisUrl);
    }

    async getAllUsers(pagination: IPagination, startDate?: string, endDate?: string) {
        let whereCond = {};
        if (startDate) {
            const [startEpoch, endDateEpoch] = getEpochFromStartEndDates(startDate, endDate);
            whereCond = {
                where: { createdAt: Between(startEpoch, endDateEpoch) }
            };
        }
        const users = await this.userRepository.find({
            ...whereCond,
            relations: ['subscriptions'],
            take: pagination.pageSize,
            skip: calculateSkip(pagination)
        });
        return (
            users
                .map(this.mapUserWithSubscriptionData)
                // sort created_at asc
                .sort((a, b) => new Date(a.sub_created_at).getTime() - new Date(b.sub_created_at).getTime())
        );
    }

    mapUserWithSubscriptionData(user: UserEntity): SendgridUserFields {
        const latestSubscription = user.subscriptions?.sort((a, b) => b.expires_at - a.expires_at)[0];
        const currentSubscription = user.subscriptions?.find(
            (s) =>
                [SubscriptionStatus.ACTIVE, SubscriptionStatus.TO_BE_CANCELED].includes(
                    s.status as SubscriptionStatus
                ) && isSubscriptionValid(s)
        );
        const canceledSubscriptions = user.subscriptions?.filter((s) => s.status === 'canceled');
        const expiresAt = latestSubscription?.expires_at;

        const hasCanceledSubscription = canceledSubscriptions?.length > 0;
        const hasActiveSubscription = !!currentSubscription;
        const didPrevCancelled = hasCanceledSubscription && hasActiveSubscription;
        let prevSubCancelled: SubscriptionEntity;
        if (didPrevCancelled) {
            canceledSubscriptions.sort((a, b) => b.createdAt - a.createdAt);
            prevSubCancelled = canceledSubscriptions[0];
        }

        return {
            id: user.id,
            email: user.email,
            subscription: latestSubscription?.product_name,
            created: user.createdAt ? new Date(user.createdAt * 1000) : new Date(user.emailVerified),
            sub_created_at: latestSubscription?.createdAt ? new Date(latestSubscription?.createdAt * 1000) : null,
            sub_last_paid: latestSubscription?.last_paid ? new Date(latestSubscription?.last_paid * 1000) : null,
            sub_last_updated: latestSubscription?.updatedAt ? new Date(latestSubscription?.updatedAt * 1000) : null,
            expires_at: expiresAt ? new Date(expiresAt * 1000) : null,
            status: latestSubscription?.status,
            prev_sub_cancelled: prevSubCancelled?.expires_at ? new Date(prevSubCancelled?.expires_at * 1000) : null,
            did_prev_cancelled: didPrevCancelled
        };
    }

    async deleteUser(id: string) {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            const selectedUser = await queryRunner.manager.findOne(UserEntity, {
                where: { id }
            });
            if (!selectedUser) {
                throw new BadGatewayException(`User with id ${id} not found !`);
            }
            // session, subscription, joinusertowatchlist, watchlist, resetemailtoken, account, user,
            await queryRunner.manager.delete(SessionEntity, { userId: id });

            await queryRunner.manager.delete(DrawingsEntity, { owner: id });

            // Watchlist and watchlist items START
            const watchlistArray = await queryRunner.manager.find(WatchlistEntity, { where: { owner: { id } } });
            for (const watchlist of watchlistArray) {
                await queryRunner.manager.delete(JoinWatchlistToScreenerEntity, { watchlist_id: watchlist.id });
            }
            await queryRunner.manager.delete(WatchlistEntity, {
                owner: { id }
            });
            await queryRunner.manager.delete(JoinUsersToWatchlistEntity, {
                user_id: id
            });
            // Watchlist and watchlist items END

            await queryRunner.manager.delete(UsersEmailTokenEntity, {
                userId: id
            });
            await queryRunner.manager.delete(AccountEntity, { userId: id });
            const subArray = await queryRunner.manager.find(SubscriptionEntity, { where: { userId: id } });
            for (const sub of subArray) {
                try {
                    await this.stripe.customers.del(sub.customer_id);
                    // await this.stripeService.deleteCustomer(sub.customer_id);
                    console.log('Deleted customer: ', sub.customer_id);
                } catch (err) {
                    console.log('Error deleting stripe customer: ', err);
                }
            }
            await queryRunner.manager.delete(SubscriptionEntity, {
                userId: id
            });

            await this.mailService.deleteContact(selectedUser.email);
            await this.oneSignalService.deleteUserByExternalId(selectedUser.id);

            if (selectedUser.firebaseId != '' && selectedUser.firebaseId != null) {
                await this.firebaseService.deleteUser(selectedUser.firebaseId);
            }
            await queryRunner.manager.delete(UserEntity, { id });
            await queryRunner.commitTransaction();
            await queryRunner.release();
            return { success: true };
        } catch (e) {
            await queryRunner.rollbackTransaction();
            await queryRunner.release();
            throw e;
        }
    }

    async getVerifiedUserId(sessionToken?: string): Promise<string | null> {
        if (!sessionToken) {
            return null;
        }

        const decodedToken = await this.firebaseService.validateToken(sessionToken);
        if (decodedToken != false) {
            const user = await this.userRepository.findOne({
                where: { firebaseId: decodedToken.user_id }
            });
            return user.id;
        }

        const session = await this.sessionRepository.findOne({
            where: { sessionToken }
        });
        if (!session) {
            return null;
        }
        return session.userId;
    }

    async createUser(userWithoutId: AdapterUserWithoutIdDTO) {
        userWithoutId.email = standardizeEmail(userWithoutId.email);

        const firebaseUser = await this.firebaseService.createUserWithEmail(userWithoutId.email);

        const chatId = getUUID(16);
        const userEntity = this.userRepository.create({
            ...userWithoutId,
            featurebase_hash: chatId,
            email_sata_opted_in: TRENDS_AI_VERSIONS_CONFIG[0].value,
            firebaseId: firebaseUser.uid
        });
        await this.mailService.upsertContact(userWithoutId.email, { partner: 'false', sendAffiliateMessage: 'true' });
        const user = await this.userRepository.save(userEntity);
        await this.oneSignalService.upsertUser(user.id, user.email, { fb_id: user.firebaseId });

        return user;
    }

    private getSubscriptionInfoArray(user: UserEntity) {
        let subInfoArray: Array<SubscriptionClientPayload> = [];
        const { adminUserEmails } = envConfig;
        if (adminUserEmails.includes(user.email)) {
            subInfoArray = [
                {
                    id: 'admin',
                    price_id: 'admin',
                    expires_at: 1904246581,
                    is_expired: false,
                    is_free_trial: false,
                    product_name: ProductName.ADMIN_TIER,
                    status: SubscriptionStatus.ACTIVE,
                    mobile_transaction_id: null,
                    mobile_subscription_id: null,
                    mobile_transaction_receipt: null,
                    has_queued_subscription_change: false,
                    platform_transaction: PlatformTransaction.WEB,
                    customer_id: 'special-access-admin',
                    created_at: 0
                }
            ];
            return { subscriptions: subInfoArray, eligibleForFreeTrial: false };
        }
        // expires_at + 48 hours >= now
        const rawSubs = user.subscriptions ?? [];
        const eligibleForFreeTrial = rawSubs.length == 0;
        subInfoArray = rawSubs.map((subscription) => {
            return {
                id: subscription.id,
                price_id: subscription.price_id,
                expires_at: subscription.expires_at,
                is_expired: !isSubscriptionValid(subscription),
                is_free_trial: subscription.is_free_trial,
                product_name: subscription.product_name as ProductName,
                status: subscription.status as SubscriptionStatus,
                customer_id: subscription.customer_id,
                has_queued_subscription_change: subscription.has_queued_subscription_change,
                created_at: subscription.createdAt,
                mobile_transaction_id: subscription.mobile_transaction_id,
                mobile_subscription_id: subscription.mobile_subscription_id,
                mobile_transaction_receipt: subscription.mobile_transaction_receipt,
                platform_transaction: subscription.platform_transaction
            };
        });
        const atLeastOneActive = subInfoArray.some((sub) => !sub.is_expired && sub.status == SubscriptionStatus.ACTIVE);
        if (subInfoArray.length > 1 && atLeastOneActive) {
            subInfoArray = subInfoArray.filter((sub) => !sub.is_expired && sub.status == SubscriptionStatus.ACTIVE);
        }
        return { subscriptions: subInfoArray, eligibleForFreeTrial };
    }

    async setPaidEmailSent(email: string, isSent: boolean) {
        const user = await this.userRepository.findOne({ where: { email } });
        if (!user) return null;
        user.paid_email_sent = isSent;
        await this.userRepository.save(user);
        return user;
    }

    async getPaidEmailSent(email: string) {
        const user = await this.userRepository.findOne({ where: { email } });
        if (!user) return null;
        return user.paid_email_sent ?? false;
    }

    async validateUserSubscriptionTier(id: string, minEligibleTier: number) {
        const user = await this.getUser(id);
        return validateSubscriptionArray(user.subscriptions, minEligibleTier);
    }

    generateFeaturebaseHash(userId: string) {
        const featurebaseSecret = envConfig.featurebaseSecret;
        if (!featurebaseSecret) return undefined;
        return crypto.createHmac('sha256', featurebaseSecret).update(userId).digest('hex');
    }

    async addFeaturebasHashAbsent(user: UserEntity, save: boolean) {
        const oldFeaturebaseHash = user.featurebase_hash;
        if (oldFeaturebaseHash && oldFeaturebaseHash.length > 16) {
            return user;
        }
        const newFeaturebaseHash = this.generateFeaturebaseHash(user.id);
        const userWithFeaturebaseHash = this.userRepository.create({
            ...user,
            featurebase_hash: newFeaturebaseHash
        });
        if (save) {
            await this.userRepository.save(userWithFeaturebaseHash);
        }
        return userWithFeaturebaseHash;
    }

    async getUser(id: string) {
        let user = await this.userRepository.findOne({
            where: { id },
            relations: ['subscriptions', 'favoriteTutorials']
        });
        if (!user) return null;

        delete user.password;
        user = await this.addFeaturebasHashAbsent(user, true);

        const { subscriptions, eligibleForFreeTrial } = this.getSubscriptionInfoArray(user);
        return { ...user, subscriptions, eligibleForFreeTrial };
    }

    async getUserByEmail(email: string, relations?: string[]) {
        const standardizedEmail = standardizeEmail(email);
        let user = await this.userRepository.findOne({
            where: { email: standardizedEmail },
            relations
        });
        if (!user) return null;

        delete user.password;
        user = await this.addFeaturebasHashAbsent(user, true);

        const { subscriptions, eligibleForFreeTrial } = this.getSubscriptionInfoArray(user);
        return { ...user, subscriptions, eligibleForFreeTrial };
    }

    async getUserSubscriptionsById(userId: string) {
        const user = await this.userRepository.findOne({
            where: { id: userId },
            relations: ['subscriptions']
        });
        if (!user) return null;

        const { subscriptions } = this.getSubscriptionInfoArray(user);
        return { subscriptions };
    }

    async getUserByFirebaseId(firebaseId: string) {
        try {
            let user = await this.userRepository.findOne({
                where: { firebaseId },
                relations: ['subscriptions', 'favoriteTutorials']
            });

            if (!user) {
                user = await this.fetchAndUpdateUserFromFirebase(firebaseId);
                if (!user) return null;
            }

            delete user.password;
            user = await this.addFeaturebasHashAbsent(user, true);

            const { subscriptions, eligibleForFreeTrial } = this.getSubscriptionInfoArray(user);

            return { ...user, subscriptions, eligibleForFreeTrial };
        } catch (error: any) {
            console.error('Error in getUserByFirebaseId:', error);
            return null;
        }
    }

    private async fetchAndUpdateUserFromFirebase(firebaseId: string): Promise<any> {
        try {
            const userFromFirebase = await this.firebaseService.getFirebaseIdByUID(firebaseId);
            if (!userFromFirebase?.uid || !userFromFirebase?.email) return null;

            const user = await this.getUserByEmail(userFromFirebase.email, ['subscriptions', 'favoriteTutorials']);
            if (!user) return null;

            await this.userRepository.update(user.id, { firebaseId: userFromFirebase.uid });

            return { ...user, firebaseId: userFromFirebase.uid };
        } catch (error: any) {
            console.error('Failed to fetch and update user from Firebase:', error);
            return null;
        }
    }

    async getUserByAccount(provider_providerAccountId: ProviderProviderAccountDTO) {
        const account = await this.accountRepository.findOne({
            where: provider_providerAccountId,
            relations: ['user']
        });
        if (!account) return null;
        if (account.user) {
            return await this.addFeaturebasHashAbsent(account.user, true);
        }
        return null;
    }

    async linkAccount(account: AdapaterAccountDTO) {
        const accountEntity = this.accountRepository.create(account);
        return await this.accountRepository.save(accountEntity);
    }

    async createSession(session: CreateSessionDTO) {
        const sessionEntity = this.sessionRepository.create(session);
        const newSession = await this.sessionRepository.save(sessionEntity);
        return await this.sessionRepository.findOne({
            where: { id: newSession.id }
        });
    }

    async getSessionAndUser(sessionToken: string) {
        const sessionAndUser = await this.sessionRepository.findOne({
            where: { sessionToken },
            relations: ['user', 'user.subscriptions']
        });
        const userAccounts = await this.accountRepository.find({
            where: { userId: sessionAndUser?.user.id, type: 'oauth' }
        });
        if (!sessionAndUser) return null;
        const expiresAt = sessionAndUser.expires as unknown as Date;
        const dateNow = new Date();
        if (expiresAt < dateNow) {
            const newExpEpochString = dateNow.setDate(dateNow.getDate() + 30).toString();
            await this.sessionRepository.save({
                ...sessionAndUser,
                expires: newExpEpochString
            });
            sessionAndUser.expires = new Date(parseInt(newExpEpochString)) as unknown as string;
        }
        const { user, ...session } = sessionAndUser;
        const { subscriptions, eligibleForFreeTrial } = this.getSubscriptionInfoArray(user);

        const isOauthUser = userAccounts.length > 0;

        delete user.password;
        const finalUser = await this.addFeaturebasHashAbsent(user, true);

        return {
            session,
            user: {
                ...finalUser,
                isOauthUser,
                sessionToken,
                subscriptions,
                eligibleForFreeTrial
            }
        };
    }

    async updateSession(data: UpdateSessionDTO) {
        await this.sessionRepository.update({ sessionToken: data.sessionToken }, data);
        // TODO: Try to return?
        return null;
    }

    async deleteSession(sessionToken: string) {
        await this.sessionRepository.delete({ sessionToken });
    }

    async updateUser(data: AdapterUserPartialDTO) {
        data.email = standardizeEmail(data.email);
        //Firebase update email
        const user = await this.userRepository.findOne({
            where: { email: data.email }
        });
        if (user.firebaseId != '' && user.firebaseId != null) {
            await this.firebaseService.updateUser(user.firebaseId, data.email, undefined);
        }
        return await this.userRepository.save(data);
    }

    async updateSataEmailOptIn(userId: string, emailOptIn: TrendAiEmailSetting) {
        const user = await this.userRepository.findOne({
            where: { id: userId }
        });
        await this.userRepository.update(userId, {
            email_sata_opted_in: emailOptIn
        });
        await this.oneSignalService.updateUserByExternalId(
            userId,
            user.email,
            user.name || 'none',
            null,
            emailOptIn !== 'disable'
        );
        // const user = await this.userRepository.findOne({ where: { id: userId } });
        // return user?.email_sata_opted_in;
    }

    async createVerificationToken(data: VerificationTokenDTO) {
        await this.verificationTokenRepository.save(this.verificationTokenRepository.create(data));
        const verificationToken = await this.verificationTokenRepository.findOne({
            where: { identifier: data.identifier }
        });
        verificationToken.id = undefined;
        return verificationToken;
    }

    async useVerificationToken(data: UseVerificationTokenDTO) {
        const verificationToken = await this.verificationTokenRepository.findOne({ where: data });
        if (!verificationToken) return null;
        await this.verificationTokenRepository.delete(data);
        verificationToken.id = undefined;
        return verificationToken;
    }

    async generateEmailVerificationCode(
        userId: string,
        referer: EmailTokenReferer
    ): Promise<{ code: string; expires: number }> {
        const code = randomNumber();
        const expires = Date.now() + EmailTokenExpires.BASE;

        await this.usersEmailTokenRepository.insert({
            userId,
            verification_code: code,
            referer,
            verification_code_expires: expires.toString()
        });

        return { code, expires };
    }

    async verifyEmailVerificationCode(
        userId: string,
        referer: EmailTokenReferer,
        code: string
    ): Promise<{
        expired: boolean;
        verified: boolean;
        record: UsersEmailTokenEntity;
    }> {
        const latestCode = await this.usersEmailTokenRepository.findOne({
            where: { userId, referer },
            order: { verification_code_expires: 'DESC' }
        });

        const expired = !latestCode || +latestCode.verification_code_expires < Date.now();
        const verified = latestCode && latestCode.verification_code === code && !latestCode.is_used;

        return {
            expired,
            verified,
            record: latestCode
        };
    }

    async generateEmailToken(
        record: UsersEmailTokenEntity,
        email: string
    ): Promise<{ token: string; expires: number }> {
        const standardizedEmail = standardizeEmail(email);
        const token = crypto
            .createHash('sha256')
            .update(`${record.id}${record.userId}${record.verification_code}`, 'utf8')
            .digest('base64');
        const expires = Date.now() + EmailTokenExpires.BASE;

        await this.usersEmailTokenRepository.update(
            { id: record.id },
            {
                new_email: standardizedEmail,
                token,
                token_expires: expires.toString()
            }
        );

        return { token, expires };
    }

    async verifyEmailToken(
        userId: string,
        token: string
    ): Promise<{
        expired: boolean;
        verified: boolean;
        record: UsersEmailTokenEntity;
    }> {
        const record = await this.usersEmailTokenRepository.findOne({
            where: { userId, token },
            relations: ['user']
        });

        const expired = !record || +record.token_expires < Date.now();
        const verified = record && !record.is_used;

        return { expired, verified, record };
    }

    async updateEmailTokenUsed(record: UsersEmailTokenEntity) {
        this.usersEmailTokenRepository.update({ id: record.id }, { is_used: true });
    }

    async checkEmailCanUse(email: string, userId?: string): Promise<{ otherUsed: boolean; selfUsed: boolean }> {
        const standardizedEmail = standardizeEmail(email);
        const record = await this.userRepository.findOne({
            where: { email: standardizedEmail }
        });

        const otherUsed = record && record.id !== userId;
        const selfUsed = record && userId && record.id === userId;

        return { selfUsed, otherUsed };
    }

    async generateAndSaveMasterPassword() {
        const uuid = getUUID(16);
        const encodeUuid = this.passwordEncrypt(uuid);
        await redisSet(this.redis, MASTER_PASSWORD_REDIS_KEY, encodeUuid, {
            ex: 60 * 5,
            asJson: false
        });
        return uuid;
    }

    async createGotAcademyUser({ name, email }: { name: string; email: string }) {
        const user = await this.getUserByEmail(email, ['subscriptions']);
        const userId = user?.id;
        if (userId) {
            const userSubscriptions = user?.subscriptions;
            const data = await this.oneSignalService.getUserByExternalId(userId);

            if (data && user.subscriptions.length) {
                const subscriptionData = await this.mapUserWithSubscriptionData(user as any);
                await this.oneSignalService.updateUserByExternalId(userId, email, name, subscriptionData, true, true);
            } else if (!data) {
                const recentSubscription = userSubscriptions?.length
                    ? userSubscriptions.sort(
                          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
                      )[0]
                    : null;
                await this.oneSignalService.upsertUser(
                    userId,
                    email,
                    recentSubscription
                        ? recentSubscription
                        : {
                              subscription: TRANSFORM_PRODUCT_TO_GOAT_ACADEMY_FORMAT.Default,
                              created: 'none',
                              sub_created_at: 'none',
                              sub_last_updated: 'none',
                              expires_at: 'none',
                              status: 'none',
                              prev_sub_cancelled: 'none',
                              did_prev_cancelled: 'none'
                          },
                    true,
                    name
                );
            }
        }
        return { success: true };
    }

    async createResetEmailVerficationCode({ userId }: { userId: string }) {
        const { code, expires } = await this.generateEmailVerificationCode(userId, EmailTokenReferer.RESET_EMAIL);
        const user = await this.userRepository.findOne({
            where: { id: userId }
        });

        await this.mailService.sendResetVerificationCodeEmail(user.email, code, expires);

        return { success: true };
    }

    async verifyResetEmailVerficationCode({ userId, code }: { userId: string } & VerifyResetEmailVerficationCodeDTO) {
        const { expired, verified, record } = await this.verifyEmailVerificationCode(
            userId,
            EmailTokenReferer.RESET_EMAIL,
            code
        );

        if (expired) {
            return { success: false, message: 'Verification code has expired' };
        }

        if (!verified || record.new_email !== null) {
            return { success: false, message: 'Verification code error' };
        }

        return { success: true };
    }

    async sendConfirmEmailEmail(userId: string, email?: string) {
        if (!email) {
            const user = await this.userRepository.findOne({
                where: { id: userId },
                select: {
                    email: true
                }
            });

            if (!user) {
                return { success: false, message: 'User not found' };
            }

            email = user.email;
        }

        const userEmailTokens = await this.usersEmailTokenRepository.find({
            where: { userId, referer: EmailTokenReferer.REGISTER }
        });

        // mark all previous email tokens as used to invalidate them
        await this.usersEmailTokenRepository.update(
            { id: In(userEmailTokens.map((t) => t.id)), is_used: false },
            { is_used: true }
        );

        const code = randomNumber();

        const expires = Date.now() + EmailTokenExpires.BASE;

        await this.usersEmailTokenRepository.insert({
            userId,
            verification_code: code,
            referer: EmailTokenReferer.REGISTER,
            verification_code_expires: expires.toString()
        });

        const record = await this.usersEmailTokenRepository.findOne({
            where: { userId, referer: EmailTokenReferer.REGISTER },
            order: { verification_code_expires: 'DESC' }
        });

        const standardizedEmail = standardizeEmail(email);
        const token = crypto
            .createHash('sha256')
            .update(`${record.id}${record.userId}${record.verification_code}`, 'utf8')
            .digest('base64');

        await this.usersEmailTokenRepository.update(
            { id: record.id },
            {
                new_email: standardizedEmail,
                token,
                token_expires: expires.toString()
            }
        );

        this.mailService.sendConfirmEmailEmail(standardizedEmail, token);

        return { success: true };
    }

    // async setResetBoundEmail({ userId, code, email }: { userId: string } & SetResetBoundEmailDTO) {
    //     const standardizedEmail = standardizeEmail(email);
    //     const { expired, verified, record } = await this.verifyEmailVerificationCode(
    //         userId,
    //         EmailTokenReferer.RESET_EMAIL,
    //         code
    //     );

    //     if (expired) {
    //         return { success: false, message: 'Verification code has expired' };
    //     }

    //     if (!verified || record.new_email !== null) {
    //         return { success: false, message: 'Verification code error' };
    //     }

    //     const { selfUsed, otherUsed } = await this.checkEmailCanUse(standardizedEmail, userId);

    //     if (selfUsed) {
    //         return {
    //             success: false,
    //             message: 'The new email address should be different from the old email address'
    //         };
    //     }

    //     if (otherUsed) {
    //         return {
    //             success: false,
    //             message: 'The provided email is already in use. Please try again with a different email'
    //         };
    //     }

    //     const { token, expires } = await this.generateEmailToken(record, standardizedEmail);

    //     await this.mailService.sendResetBoundLinkEmail(standardizedEmail, token, expires);

    //     return { success: true };
    // }

    async resetEmailWithoutConfirmation({
        userId,
        email
    }: { userId: string } & SetResetBoundEmailWithoutConfirmationDTO) {
        const standardizedEmail = standardizeEmail(email);

        const { selfUsed, otherUsed } = await this.checkEmailCanUse(email, userId);

        if (selfUsed) {
            return {
                success: false,
                message: 'The new email address should be different from the old email address'
            };
        }

        if (otherUsed) {
            return {
                success: false,
                message: 'The provided email is already in use. Please try again with a different email'
            };
        }

        await this.userRepository.update(userId, {
            email: standardizedEmail
        });

        const oldUser = await this.userRepository.findOneBy({ id: userId });

        await this.firebaseService.updateUser(oldUser.firebaseId, standardizedEmail, undefined);

        const token = await this.firebaseService.createCustomToken(oldUser.firebaseId);

        return { success: true, token };
    }

    async confirmBindingEmail({ userId, token }: { userId: string } & ConfirmBindingEmailDTO) {
        const { expired, verified, record } = await this.verifyEmailToken(userId, token);

        if (!verified || expired) {
            return { success: false, message: 'Magic link is dead' };
        }
        // get old email, update sendgrid
        const oldUser = await this.userRepository.findOneBy({ id: userId });
        const { email: oldUserEmail } = oldUser;

        this.updateUserEmail({
            oldEmail: oldUserEmail,
            newEmail: record.new_email,
            userId
        });
        this.updateEmailTokenUsed(record);

        if (oldUser.firebaseId != '' && oldUser.firebaseId != null) {
            const token = await this.firebaseService.createCustomToken(oldUser.firebaseId);
            return { success: true, email: record.new_email, token };
        }
        return { success: true, email: record.new_email };
    }

    async confirmEmail({ userId, token }: { userId: string } & ConfirmBindingEmailDTO) {
        const { expired, verified, record } = await this.verifyEmailToken(userId, token);

        if (!verified || expired) {
            return { success: false, message: 'Link expired' };
        }

        await this.userRepository.update(userId, {
            emailVerified: `${moment().toISOString()}`
        });
        this.updateEmailTokenUsed(record);
        try {
            this.mixpanelService.track('Email confirmed', {
                distinct_id: userId
            });
            this.mixpanelService.sendAnalytics(
                'Email confirmed',
                record?.user?.email || record?.new_email,
                record?.user?.name
            );
        } catch (err) {
            console.log('err', err);
        }

        return { success: true };
    }

    async updateCommission({ userId, commission }: { userId: string; commission: CommissionValue }) {
        const user = await this.userRepository.findOne({
            where: { id: userId }
        });

        await this.userRepository.update(userId, {
            flags: {
                ...(user.flags || {}),
                commission
            }
        });

        return { success: true };
    }

    async generateUserTokenByEmail(email: string) {
        const standardizedEmail = standardizeEmail(email);
        const user = await this.userRepository.findOne({
            where: { email: standardizedEmail }
        });
        if (!user) {
            return { success: false, message: 'User Not Found' };
        }
        console.log('user.firebaseId', user.firebaseId);
        const token = await this.firebaseService.createCustomToken(user.firebaseId);
        return { success: true, token };
    }

    async updateUserEmailAndPassword({ email, password, userId }: { email: string; password: string; userId: string }) {
        const user = await this.userRepository.findOne({
            where: { id: userId }
        });

        if (!user) {
            return {
                success: false,
                message: 'User not found'
            };
        }

        if (user.emailVerified) {
            return {
                success: false,
                message: 'Email already verified'
            };
        }

        const standardizedEmail = standardizeEmail(email);
        const { otherUsed } = await this.checkEmailCanUse(standardizedEmail);
        const { verdict } = await this.mailService.validateEmail(standardizedEmail);

        if (verdict && verdict === 'Invalid') {
            return {
                success: false,
                message: 'Your email is not valid. Please use another email'
            };
        }

        if (otherUsed) {
            return {
                success: false,
                message: 'The provided email is already in use. Please try again with a different email'
            };
        }

        await this.userRepository.update(userId, {
            email: standardizedEmail,
            password: this.passwordEncrypt(password)
        });

        await this.sendConfirmEmailEmail(userId, standardizedEmail);
        //Firebase user update
        if (user.firebaseId != '' && user.firebaseId != null) {
            await this.firebaseService.updateUser(user.firebaseId, standardizedEmail, password);
        } else {
            const firebaseUser = await this.firebaseService.createUserWithEmailAndPassword({
                email: standardizedEmail,
                password: password
            });
            await this.userRepository.update(user.id, {
                firebaseId: firebaseUser.uid
            });
        }

        return { success: true };
    }

    async updateUserEmail({ oldEmail, newEmail, userId }: { oldEmail: string; newEmail: string; userId: string }) {
        // Sendgrid update
        await this.mailService.updateContactEmail(oldEmail, newEmail);

        // DB update
        await this.userRepository.update(userId, { email: newEmail });

        const user = await this.userRepository.findOne({
            where: { id: userId }
        });

        if (user.firebaseId != '' && user.firebaseId != null) {
            await this.firebaseService.updateUser(user.firebaseId, newEmail, undefined);
        }

        // Delete accounts of providers
        await this.accountRepository.delete({ userId });
    }

    async checkEmail(email: string) {
        const standardizedEmail = standardizeEmail(email);
        const { otherUsed } = await this.checkEmailCanUse(standardizedEmail);

        return { used: otherUsed };
    }

    passwordEncrypt(str: string) {
        return crypto.createHash('sha256').update(str, 'utf8').digest('hex');
    }

    async register({ email, password }: RegisterDto) {
        const standardizedEmail = standardizeEmail(email);
        const { otherUsed } = await this.checkEmailCanUse(standardizedEmail);
        const { verdict } = await this.mailService.validateEmail(email);

        if (verdict && verdict === 'Invalid') {
            return {
                success: false,
                message: 'Your email is not valid. Please use another email'
            };
        }

        if (otherUsed) {
            return {
                success: false,
                message: 'The provided email is already in use. Please try again with a different email'
            };
        }

        const firebaseUser = await this.firebaseService.createUserWithEmailAndPassword({ email, password });
        const user = {
            email,
            password: this.passwordEncrypt(password),
            createdAt: Math.floor(Date.now() / 1000),
            role: Role.User,
            firebaseId: firebaseUser.uid,
            emailVerified: `${moment().toISOString()}`
        };
        await this.mailService.upsertContact(email, { partner: 'false', sendAffiliateMessage: 'true' });
        const userRecord = await this.userRepository.insert(user);

        const userId = userRecord.identifiers[0].id;
        await this.oneSignalService.upsertUser(userId, email, { fb_id: user.firebaseId });

        await this.mixpanelService.setPeople(userId, {
            $email: email,
            subscription_status: 'never_subscribed',
            ...user
        });

        ['Registration', 'Email confirmed'].forEach((event) => {
            this.mixpanelService.track(event, { distinct_id: userId });
            this.mixpanelService.sendAnalytics(event, email);
        });

        return { success: true };
    }

    async createUserWithoutPassword(data: CheckUserCreateWithoutPasswordDTO) {
        const user = await this.userRepository.findOne({
            where: { email: data.email }
        });
        if (user) {
            if (user.firebaseId == null || user.firebaseId == '') {
                user.firebaseId = data.uid;
                if ((user.password == null || user.password == '') && user.emailVerified == null) {
                    user.emailVerified = Math.floor(Date.now() / 1000).toString();
                }
                await this.userRepository.save(user);

                await this.mixpanelService.setPeople(user.id, {
                    $email: user.email,
                    $name: user.name || null,
                    subscription_status: 'never_subscribed',
                    ...user
                });

                this.mixpanelService.track('Registration', {
                    distinct_id: user.id
                });
                this.mixpanelService.track('Email confirmed', {
                    distinct_id: user.id
                });
                this.mixpanelService.sendAnalytics('Registration', user.email, user.name);
                this.mixpanelService.sendAnalytics('Email confirmed', user.email, user.name);
            }
        } else {
            const user = {
                name: null,
                firebaseId: data.uid,
                email: data.email,
                password: null,
                emailVerified: Math.floor(Date.now() / 1000).toString(),
                createdAt: Math.floor(Date.now() / 1000),
                role: Role.User
            };
            if (data.name) {
                user.name = data.name;
            }
            await this.mailService.upsertContact(data.email, { partner: 'false', sendAffiliateMessage: 'true' });
            const userRecord = await this.userRepository.insert(user);
            const userId = userRecord.identifiers[0].id;
            await this.oneSignalService.upsertUser(userId, user.email, { fb_id: user.firebaseId });

            await this.mixpanelService.setPeople(userId, {
                $email: user.email,
                $name: user.name || null,
                subscription_status: 'never_subscribed',
                ...user
            });
            await this.mixpanelService.track('Registration', {
                distinct_id: userId
            });
            await this.mixpanelService.track('Email confirmed', {
                distinct_id: userId
            });
            await this.mixpanelService.sendAnalytics('Registration', user.email, user.name || data.name);
            await this.mixpanelService.sendAnalytics('Email confirmed', user.email, user.name || data.name);
        }
    }

    async accountLogin({ email, password }: AccountLoginDTO) {
        const standardizedEmail = standardizeEmail(email);
        const cachedData = await redisGet<string>(this.redis, MASTER_PASSWORD_REDIS_KEY, false);
        if (cachedData) {
            if (cachedData === this.passwordEncrypt(password)) {
                const user = await this.userRepository.findOne({
                    where: { email: standardizedEmail }
                });
                if (!user) {
                    return {
                        success: false,
                        message: 'User with provided credentials not found'
                    };
                }
                const { subscriptions, eligibleForFreeTrial } = this.getSubscriptionInfoArray(user);
                delete user.password;
                return {
                    success: true,
                    user: { ...user, subscriptions, eligibleForFreeTrial }
                };
            }
        }
        const user = await this.userRepository.findOne({
            where: {
                email: standardizedEmail,
                password: this.passwordEncrypt(password)
            }
        });
        if (!user) {
            return {
                success: false,
                message: 'User with provided credentials not found'
            };
        }

        const { subscriptions, eligibleForFreeTrial } = this.getSubscriptionInfoArray(user);

        delete user.password;

        return {
            success: true,
            user: { ...user, subscriptions, eligibleForFreeTrial }
        };
    }

    async createFindPasswordVerificationCode({ email }: CreateFindPasswordVerificationCodeDTO) {
        const standardizedEmail = standardizeEmail(email);
        const user = await this.userRepository.findOne({
            where: { email: standardizedEmail }
        });

        if (!user) {
            return {
                success: false,
                message: 'Account not found. Please check your email'
            };
        }

        const { code, expires } = await this.generateEmailVerificationCode(user.id, EmailTokenReferer.FIND_PASSWORD);

        await this.mailService.sendFindPasswordVerificationCodeEmail(user.email, code, expires);

        return { success: true };
    }

    async verifyFindPasswordVerificationCode({ email, code }: VeirfyFindPasswordVerificationCodeDTO) {
        const standardizedEmail = standardizeEmail(email);
        const user = await this.userRepository.findOne({
            where: { email: standardizedEmail }
        });

        if (!user) {
            return {
                success: false,
                message: 'Account not found. Please check your email'
            };
        }

        const { verified, expired } = await this.verifyEmailVerificationCode(
            user.id,
            EmailTokenReferer.FIND_PASSWORD,
            code
        );

        return { success: verified && !expired };
    }

    async adminResetPassword({ email }: FindPasswordDTO) {
        const standardizedEmail = standardizeEmail(email);
        const user = await this.userRepository.findOne({
            where: { email: standardizedEmail }
        });
        const password = generatePassword();
        if (!user) {
            return {
                success: false,
                message: 'Account not found. Please check your email'
            };
        }

        await this.userRepository.update(user.id, {
            password: this.passwordEncrypt(password)
        });

        return { success: true, message: `Made password ${password}` };
    }

    async findPassword({ email, code, password }: FindPasswordDTO) {
        const standardizedEmail = standardizeEmail(email);
        const user = await this.userRepository.findOne({
            where: { email: standardizedEmail }
        });

        if (!user) {
            return {
                success: false,
                message: 'Account not found. Please check your email'
            };
        }

        const { verified, expired, record } = await this.verifyEmailVerificationCode(
            user.id,
            EmailTokenReferer.FIND_PASSWORD,
            code
        );

        if (expired) {
            return { success: false, message: 'Verification code has expired' };
        }

        if (!verified) {
            return { success: false, message: 'Verification code error' };
        }

        await this.userRepository.update(user.id, {
            password: this.passwordEncrypt(password)
        });

        if (user.firebaseId != '' && user.firebaseId != null) {
            await this.firebaseService.updateUser(user.firebaseId, undefined, password);
        } else {
            const firebaseUser = await this.firebaseService.createUserWithEmailAndPassword({
                email: standardizedEmail,
                password: password
            });
            await this.userRepository.update(user.id, {
                firebaseId: firebaseUser.uid
            });
        }

        await this.updateEmailTokenUsed(record);

        return { success: true };
    }

    async resetPasswordAuthorized({ email, password, userId }: ResetPasswordAuthorizedDTO) {
        const standardizedEmail = standardizeEmail(email);
        const user = await this.userRepository.findOne({
            where: { id: userId }
        });

        await this.userRepository.update(user.id, {
            password: this.passwordEncrypt(password)
        });

        if (user.firebaseId != '' && user.firebaseId != null) {
            await this.firebaseService.updateUser(user.firebaseId, undefined, password);
        } else {
            const firebaseUser = await this.firebaseService.createUserWithEmailAndPassword({
                email: standardizedEmail,
                password: password
            });
            await this.userRepository.update(user.id, {
                firebaseId: firebaseUser.uid
            });
        }

        return { success: true };
    }

    async checkAccountExists({ email }: CheckAccountExistsDTO) {
        const standardizedEmail = standardizeEmail(email);
        const user = await this.userRepository.findOne({
            where: { email: standardizedEmail }
        });
        return { exists: !!user };
    }

    async resetPassword(userId: string, { password, newPassword }: ResetPasswordDTO) {
        const user = await this.userRepository.findOne({
            where: {
                id: userId,
                password: this.passwordEncrypt(password)
            }
        });

        if (!user) {
            return { success: false };
        }
        await this.userRepository.update(user.id, {
            password: this.passwordEncrypt(newPassword)
        });

        if (user.firebaseId != '' && user.firebaseId != null) {
            await this.firebaseService.updateUser(user.firebaseId, undefined, newPassword);
        } else {
            await this.firebaseService.createUserWithEmailAndPassword({ email: user.email, password: newPassword });
        }

        return { success: true };
    }

    async updateUserSurveyData(
        userId: string,
        { name, phone, howDidYouFindOutAboutUs, whatDescribesYouBest }: UpdateUserSurveyDataDTO
    ) {
        try {
            await this.userRepository.update(userId, {
                name,
                phone,
                surveyData: {
                    howDidYouFindOutAboutUs,
                    whatDescribesYouBest
                }
            });

            await this.oneSignalService.updateNameByExternalId(userId, name || 'none');

            return { success: true };
        } catch (e) {
            return { success: false, message: 'Failed to update user' };
        }
    }

    // Get all users with at least 1 subscription
    async getUsersWithSubscriptionExist() {
        return this.userRepository
            .createQueryBuilder('user')
            .leftJoinAndSelect('user.subscriptions', 'subscription')
            .where('subscription.id IS NOT NULL') // Assuming 'id' is the primary key of the 'subscriptions' table
            .getMany();
    }

    async getAllUsersWithSubs() {
        const users = this.userRepository.createQueryBuilder('user');
        users.leftJoinAndSelect('user.subscriptions', 'subscriptions');

        return users.getMany();
    }

    async getAllUsersWithWatchlists() {
        return this.userRepository.find({
            relations: ['watchlistsOwned']
        });
    }

    async getAllUsersDays(days: number) {
        return this.userRepository.find({
            where: {
                createdAt: MoreThan(Math.floor((Date.now() - days * 24 * 60 * 60 * 1000) / 1000))
            }
        });
    }

    async getAllUsersWithoutPagination() {
        return this.userRepository.find();
    }
}
