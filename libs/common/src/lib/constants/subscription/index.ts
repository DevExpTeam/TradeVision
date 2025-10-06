export enum SubscriptionStatus {
    ACTIVE = 'active',
    TRIALING = 'trialing',
    TO_BE_CANCELED = 'to_be_canceled',
    FAILED = 'failed',
    CANCELED = 'canceled',
    EXPIRED = 'expired'
}

export enum ProductName {
    FOUNDERS_TIER = 'Founders Tier',
    ADMIN_TIER = 'Admin Access',
    PREMIUM_TIER = 'Premium Tier'
}

const toDashedFormat = (str: string) => str.replace(/\s+/g, '-');

export const GOAT_ACADEMY_SUBSCRIPTIONS = [
    `${toDashedFormat(ProductName.PREMIUM_TIER)}-Goat-Academy`,
    `${toDashedFormat(ProductName.FOUNDERS_TIER)}-Goat-Academy`,
    `${toDashedFormat(ProductName.ADMIN_TIER)}-Goat-Academy`,
    'Goat-Academy'
];

export const TRANSFORM_PRODUCT_TO_GOAT_ACADEMY_FORMAT = {
    [ProductName.PREMIUM_TIER]: `${toDashedFormat(ProductName.PREMIUM_TIER)}-Goat-Academy`,
    [ProductName.FOUNDERS_TIER]: `${toDashedFormat(ProductName.FOUNDERS_TIER)}-Goat-Academy`,
    [ProductName.ADMIN_TIER]: `${toDashedFormat(ProductName.ADMIN_TIER)}-Goat-Academy`,
    Default: 'Goat-Academy'
};

export const CURRENT_TIER_ONE_PRODUCT_NAME = ProductName.FOUNDERS_TIER;

export const SUBSCRIPTION_TIER_MAPPING = {
    [ProductName.FOUNDERS_TIER]: 1,
    [ProductName.PREMIUM_TIER]: 1,
    [ProductName.ADMIN_TIER]: 10
};
