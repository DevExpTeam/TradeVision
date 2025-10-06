import {
    Column,
    Entity,
    Index,
    JoinTable,
    ManyToMany,
    ManyToOne,
    OneToMany,
    PrimaryColumn,
    PrimaryGeneratedColumn,
    ValueTransformer
} from 'typeorm';

import {
    EmailTokenReferer,
    PlatformTransaction,
    Role,
    type TrendAiEmailSetting,
    type UserFlags,
    type UserSurveyData
} from '@optionswatch/common';
import {
    CustomTradeStrategyEntity,
    TradeEntity,
    TutorialsEntity,
    type DrawingsEntity,
    type JoinUsersToWatchlistEntity,
    type WatchlistEntity
} from '../index';

import { CustomBaseEntity } from './base';
import { DailyPNLEntity } from './dailypnl';

const transformer: Record<'date' | 'bigint', ValueTransformer> = {
    date: {
        from: (date: string) => {
            const digitOnly = /^\d+$/.test(date);
            if (digitOnly) {
                return new Date(parseInt(date, 10));
            }
            return date && new Date(date);
        },
        to: (date?: Date) => date?.valueOf().toString()
    },
    bigint: {
        from: (bigInt: string) => bigInt && parseInt(bigInt, 10),
        to: (bigInt?: number) => bigInt?.toString()
    }
};

@Entity({ name: 'users' })
@Index(['email'], { unique: true })
@Index(['firebaseId'], { unique: true })
@Index(['email_sata_opted_in'])
export class UserEntity extends CustomBaseEntity {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ type: 'varchar', nullable: true, name: 'firebase_id' })
    firebaseId!: string | null;

    @Column({ type: 'varchar', nullable: true, name: 'affiliate_id' })
    affiliateId!: string | null;

    @Column({ type: 'varchar', nullable: true, name: 'refer_id' })
    referId!: string | null;

    @Column({ type: 'varchar', nullable: true, name: 'refer_link' })
    referLink!: string | null;

    @Column({ nullable: true })
    fbclid: string;

    @Column({ nullable: true })
    fbp: string;

    @Column({ nullable: true })
    coupon: string;

    @Column({ type: 'varchar', nullable: true })
    name!: string | null;

    @Column({ type: 'varchar', nullable: true })
    phone!: string | null;

    @Column({ type: 'varchar', nullable: true, unique: true })
    email!: string | null;

    @Column({ type: 'varchar', nullable: true })
    password!: string | null;

    @Column({ type: 'varchar', nullable: true, transformer: transformer.date })
    emailVerified!: string | null;

    @Column({ type: 'varchar', nullable: true })
    image!: string | null;

    @Column({ type: 'bool', default: false })
    paid_email_sent: boolean;

    @Column({ type: 'enum', enum: Role, default: Role.User })
    role: Role;

    @Column('simple-json', { nullable: true })
    flags: UserFlags;

    @Column('simple-json', { nullable: true })
    surveyData: UserSurveyData;

    @Column({ nullable: true })
    featurebase_hash: string;

    @Column({ type: 'varchar', default: 'a0' })
    email_sata_opted_in: TrendAiEmailSetting;

    @Column({ type: 'bool', default: false })
    free_month_granted: boolean;

    @OneToMany(() => SessionEntity, (session) => session.userId)
    sessions!: Array<SessionEntity>;

    @OneToMany(() => AccountEntity, (account) => account.userId)
    accounts!: Array<AccountEntity>;

    @OneToMany(() => SubscriptionEntity, (subscription) => subscription.user)
    subscriptions!: Array<SubscriptionEntity>;

    @OneToMany('WatchlistEntity', 'owner')
    watchlistsOwned: Array<WatchlistEntity>;

    @OneToMany('JoinUsersToWatchlistEntity', 'user')
    userToWatchlist: Array<JoinUsersToWatchlistEntity>;

    @OneToMany('DrawingsEntity', 'owner')
    drawingsOwned: Array<DrawingsEntity>;

    @OneToMany('TradeEntity', 'owner')
    tradesOwned: Array<TradeEntity>;

    @OneToMany('TradeEntity', 'owner')
    dailyPNL: Array<DailyPNLEntity>;

    @ManyToMany(() => TutorialsEntity, (tutorial) => tutorial.usersFavorited, { cascade: true })
    @JoinTable({ name: 'join_users_to_tutorial' })
    favoriteTutorials: TutorialsEntity[];

    @OneToMany('CustomTradeStrategyEntity', 'owner')
    customTradeStrategies: CustomTradeStrategyEntity[];
}

@Entity({ name: 'accounts' })
export class AccountEntity {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ type: 'uuid' })
    userId!: string;

    @Column()
    type!: string;

    @Column()
    provider!: string;

    @Column()
    providerAccountId!: string;

    @Column({ type: 'varchar', nullable: true })
    refresh_token!: string | null;

    @Column({ type: 'varchar', nullable: true })
    access_token!: string | null;

    @Column({
        nullable: true,
        type: 'bigint',
        transformer: transformer.bigint
    })
    expires_at!: number | null;

    @Column({ type: 'varchar', nullable: true })
    token_type!: string | null;

    @Column({ type: 'varchar', nullable: true })
    scope!: string | null;

    @Column({ type: 'varchar', nullable: true })
    id_token!: string | null;

    @Column({ type: 'varchar', nullable: true })
    session_state!: string | null;

    @ManyToOne(() => UserEntity, (user) => user.accounts, {
        createForeignKeyConstraints: true
    })
    user!: UserEntity;
}

@Entity({ name: 'sessions' })
export class SessionEntity {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ unique: true })
    sessionToken!: string;

    @Column({ type: 'uuid' })
    userId!: string;

    @Column({ transformer: transformer.date })
    expires!: string;

    @ManyToOne(() => UserEntity, (user) => user.sessions)
    user!: UserEntity;
}

@Entity({ name: 'verification_tokens' })
export class VerificationTokenEntity {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column()
    token!: string;

    @Column()
    identifier!: string;

    @Column({ transformer: transformer.date })
    expires!: string;
}

@Entity({ name: 'users_email_token' })
export class UsersEmailTokenEntity {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'uuid' })
    userId: string;

    @Column({ type: 'int' })
    referer: EmailTokenReferer;

    @Column()
    verification_code!: string;

    @Column({ transformer: transformer.date })
    verification_code_expires: string;

    @Column({ nullable: true })
    token: string;

    @Column({ transformer: transformer.date, nullable: true })
    token_expires: string;

    @Column({ nullable: true })
    new_email: string;

    @Column({ default: false })
    is_used: boolean;

    @ManyToOne(() => UserEntity, (user) => user.sessions)
    user!: UserEntity;
}

@Entity('subscriptions')
export class SubscriptionEntity extends CustomBaseEntity {
    @PrimaryColumn({ nullable: false })
    id!: string;

    @Column()
    product_id!: string;

    @Column()
    price_id!: string;

    @Column()
    product_name!: string;

    @Column({ type: 'uuid' })
    userId!: string;

    @Column({ nullable: true })
    customer_id!: string;

    @Column({ nullable: true })
    is_free_trial!: boolean;

    @Column({ nullable: true })
    expires_at!: number | null;

    @Column({ nullable: true })
    last_paid!: number | null;

    @Column({ nullable: true })
    last_payment_failed!: boolean;

    @Column({ default: 0 })
    attempt_count: number;

    @Column({ nullable: true })
    next_scheduled_attempt: number;

    // Can't just change to enum otherwise column will be dropped during migration and then recreated
    @Column({ nullable: true })
    status!: string;

    @Column({ nullable: true, default: '' })
    promo!: string;

    @ManyToOne(() => UserEntity, (user) => user.subscriptions)
    user!: UserEntity;

    @Column({ nullable: true, default: '' })
    mobile_transaction_id: string;

    @Column({ nullable: true, default: '' })
    mobile_subscription_id!: string;

    @Column({ nullable: true, default: false })
    has_queued_subscription_change!: boolean;

    @Column({ nullable: true, default: '' })
    mobile_transaction_receipt: string;

    @Column({
        type: 'enum',
        enum: PlatformTransaction,
        default: PlatformTransaction.WEB
    })
    platform_transaction!: PlatformTransaction;
}

export interface SendgridUserFields {
    id: string;
    created: Date | null;
    did_prev_cancelled: boolean;
    expires_at: Date | null;
    prev_sub_cancelled: Date | null;
    status: string;
    sub_created_at: Date | null;
    sub_last_paid: Date | null;
    sub_last_updated: Date | null;
    subscription: string;
    email: string;
}
export interface SendgridAffiliateField {
    partner: string;
    sendAffiliateMessage: string;
}
export interface TransformedSendgridUserFields {
    id: string;
    created: Date | '';
    did_prev_cancelled: 'True' | 'False';
    expires_at: Date | '';
    prev_sub_cancelled: Date | '';
    status: string;
    sub_created_at: Date | '';
    sub_last_paid: Date | '';
    sub_last_updated: Date | '';
    subscription: string;
}
