import { CURRENT_TIER_ONE_PRODUCT_NAME } from '../subscription';
import { SubscriptionPlan } from '../../interfaces';

export enum PlanFeature {
    LIVE_OPTIONS_DATA = 'live_options_data',
    CHANCE_OF_PROFIT = 'chance_of_profit',
    OI_VOLUME = 'oi_volume',
    WATCHLIST = 'watchlist',
    SCREENER = 'screener',
    STOCK_CHART = 'stock_chart',
    OPTIONS_CHART = 'options_chart',
    BASIC_TIER_FEATURES = 'basic_tier_features'
}
const width = 250;
const height = 82;

export const UPGRADE_PLAN_INFO_MAP = {
    [PlanFeature.LIVE_OPTIONS_DATA]: {
        title: 'Live Options Data',
        path: '/feature_live_options_data.svg',
        width,
        height,
        description: undefined
    },
    [PlanFeature.CHANCE_OF_PROFIT]: {
        title: 'Chance of Profit',
        path: '/feature_chance_of_profit.svg',
        width,
        height,
        description: 'Get access to the market’s expectation of how likely your options trade will be'
    },
    [PlanFeature.BASIC_TIER_FEATURES]: {
        title: 'All Basic Tier Features',
        path: '/feature_basic_tier_features.svg',
        width,
        height,
        description: undefined
    },
    [PlanFeature.OI_VOLUME]: {
        title: 'Open Interest & Volume Overlay',
        path: '/feature_oi_volume.svg',
        width,
        height,
        description: 'Options put & call volume and OI to identify where the market interest and liquidity is'
    },
    [PlanFeature.WATCHLIST]: {
        title: 'Watchlist',
        path: '/feature_watchlist.svg',
        width,
        height,
        description: 'Save your selected tickers in a watchlist for easy access in the screener'
    },
    [PlanFeature.SCREENER]: {
        title: 'Stock Screener',
        path: '/feature_screener.svg',
        width,
        height,
        description: 'Find your preferred list of stocks based on IV percentile, volume, price movement etc.'
    },
    [PlanFeature.STOCK_CHART]: {
        title: 'Stock Chart',
        path: '/feature_stock_chart.svg',
        width,
        height,
        description:
            'Historical daily stock price when you build out your option strategies. Technical indicators available'
    },
    [PlanFeature.OPTIONS_CHART]: {
        title: 'Options Chart',
        path: '/feature_options_chart.svg',
        width,
        height,
        description:
            'Options strategy visualized in a easy-to-read way with ability to choose different strategies and adjust trades.'
    }
};

export const PREMIUM_TIER_FEATURES = [
    UPGRADE_PLAN_INFO_MAP[PlanFeature.BASIC_TIER_FEATURES],
    UPGRADE_PLAN_INFO_MAP[PlanFeature.WATCHLIST],
    UPGRADE_PLAN_INFO_MAP[PlanFeature.OI_VOLUME],
    UPGRADE_PLAN_INFO_MAP[PlanFeature.LIVE_OPTIONS_DATA],
    UPGRADE_PLAN_INFO_MAP[PlanFeature.CHANCE_OF_PROFIT]
];
export const BASIC_TIER_FEATURES = [
    UPGRADE_PLAN_INFO_MAP[PlanFeature.SCREENER],
    UPGRADE_PLAN_INFO_MAP[PlanFeature.STOCK_CHART],
    UPGRADE_PLAN_INFO_MAP[PlanFeature.OPTIONS_CHART]
];

export enum PlanSubPeriod {
    MONTHLY = 'monthly',
    YEARLY = 'yearly',
    MONTHLY_FOUNDERS = 'monthly_founders',
    YEARLY_FOUNDERS = 'yearly_founders',
    MONTHLY_MOBILE = 'monthly_mobile',
    YEARLY_MOBILE = 'yearly_mobile',
    FREE = 'free'
}

export const PLAN_PRICING_DETAILS: Array<SubscriptionPlan> = [
    {
        name: 'Basic Tier',
        price: { monthly: 'Free Forever', yearly: 'Free Forever' },
        description: 'We believe it providing freely accessible information to help you trade faster and better.',
        logoColor: 'main'
    },
    {
        name: CURRENT_TIER_ONE_PRODUCT_NAME,
        price: { monthly: '$19.99', yearly: '$192' },
        fullPrice: { monthly: '$25', yearly: '$250' },
        pricePer: { monthly: 'mo', yearly: 'yr' },
        description: 'More features will be coming soon. Subscribe now to lock in our best rate. ',
        stripePriceId: {
            [PlanSubPeriod.MONTHLY]: process.env.NEXT_PUBLIC_STRIPE_PREMIUM_MONTHLY_PRICE_ID,
            [PlanSubPeriod.YEARLY]: process.env.NEXT_PUBLIC_STRIPE_PREMIUM_YEARLY_PRICE_ID,
            [PlanSubPeriod.MONTHLY_FOUNDERS]: process.env.NEXT_PUBLIC_STRIPE_STANDARD_MONTHLY_PRICE_ID,
            [PlanSubPeriod.YEARLY_FOUNDERS]: process.env.NEXT_PUBLIC_STRIPE_STANDARD_YEARLY_PRICE_ID
        },
        logoColor: 'red'
    },
    {
        name: 'Mobile Subscription',
        price: { monthly: '$29.99', yearly: '$230' },
        pricePer: { monthly: 'mo', yearly: 'yr' },
        description: 'More features will be coming soon. Subscribe now to lock in our best rate. ',
        stripePriceId: {
            [PlanSubPeriod.MONTHLY_MOBILE]: process.env.NEXT_PUBLIC_MOBILE_PREMIUM_MONTHLY_PRICE_ID,
            [PlanSubPeriod.YEARLY_MOBILE]: process.env.NEXT_PUBLIC_MOBILE_PREMIUM_YEARLY_PRICE_ID,
        },
        logoColor: 'red'
    }
];
