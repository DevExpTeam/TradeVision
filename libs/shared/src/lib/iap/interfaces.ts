import {PlatformTransaction} from "@optionswatch/common";

export interface RevenueCatEvent {
    aliases?: string[];
    app_id?: string;
    app_user_id?: string;
    commission_percentage?: number;
    country_code?: string;
    currency?: string;
    entitlement_id?: string;
    entitlement_ids?: string[];
    environment?: string;
    event_timestamp_ms?: number;
    expiration_at_ms?: number;
    id?: string;
    is_family_share?: boolean;
    metadata?: any;
    offer_code?: string;
    original_app_user_id?: string;
    original_transaction_id?: string;
    period_type?: string;
    presented_offering_id?: string;
    price?: number;
    price_in_purchased_currency?: number;
    product_id?: string;
    purchased_at_ms?: number;
    renewal_number?: number;
    new_product_id?: string;
    store?: string;
    subscriber_attributes?: Record<string, {
        updated_at_ms?: number;
        value?: string;
    }>;
    takehome_percentage?: number;
    tax_percentage?: number;
    transaction_id?: string;
    type?: string;
    /*type?: 'INITIAL_PURCHASE' | 'RENEWAL' | 'PRODUCT_CHANGE' | 'CANCELLATION' | 'EXPIRATION';*/
}

export interface RestoreMobileSubscription {
    product_id: string;
    is_active: boolean;
    is_trial: boolean;
    is_to_be_canceled: boolean;
    purchase_date: number;
    platform: PlatformTransaction;
    has_queued_subscription_change: boolean;
    expiration_date: number;
}

