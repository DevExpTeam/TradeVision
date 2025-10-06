import { ProductName, ScreenerRecord, SubscriptionStatus, TrendsAiVersion } from '../../constants';
import { CommissionValue } from '../option/base';

export interface RequestModel extends Request {
    userId?: string;
}

export interface UserFlags {
    numTrialDays: number;
    commission: CommissionValue;
}

export interface UserSurveyData {
    whatDescribesYouBest: string;
    howDidYouFindOutAboutUs: string;
}

export enum PlatformTransaction {
    WEB = 'web',
    IOS = 'ios',
    ANDROID = 'android'
}

export interface SubscriptionClientPayload {
    id: string;
    price_id: string;
    expires_at: number;
    is_expired: boolean;
    is_free_trial: boolean;
    product_name: ProductName;
    status: SubscriptionStatus;
    customer_id: string;
    created_at: number;
    mobile_transaction_id: string;
    mobile_subscription_id: string;
    mobile_transaction_receipt: string;
    has_queued_subscription_change: boolean;
    platform_transaction: PlatformTransaction;
}

interface FedInterestRateRecord {
    record_date: string;
    avg_interest_rate_amt: string;
}
export interface FedInterestRateResponse {
    data: Array<FedInterestRateRecord>;
}

export interface ReduxAction<T> {
    type: string;
    payload: T;
}

export type QueryType<T> = {
    data?: T;
    status: 'pending' | 'error' | 'success';
};

export interface IPagination {
    page: number;
    pageSize: number;
}

export interface RecentAndPopularTicker {
    ticker: ScreenerRecord['id'];
    name: ScreenerRecord['name'];
}

export type TrendAiEmailSetting = TrendsAiVersion | 'disable';

export interface ColumnSetting {
    id: string;
    title: string;
    isVisible: boolean;
}

export interface CountryOption {
    code: string;
    label: string;
}

export type MixpanelSubStatus = 'never_subscribed' | 'free_trial' | 'active_paid' | 'churned';
