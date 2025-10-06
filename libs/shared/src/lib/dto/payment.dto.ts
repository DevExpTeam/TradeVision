import {
    IsArray,
    IsBoolean, IsEnum,
    IsNotEmpty,
    IsNumber,
    IsObject,
    IsOptional,
    IsString,
    ValidateNested
} from 'class-validator';
import Stripe from 'stripe';
import {Type} from "class-transformer";
import {PlatformTransaction} from "@optionswatch/common";

export class CreateBillingPortalSessionDTO {
    @IsNotEmpty()
    readonly customerId: string;

    @IsNotEmpty()
    readonly returnUrl: string;
}

export class CreateCheckoutSessionDTO {
    @IsNotEmpty()
    readonly email: string;
    @IsNotEmpty()
    readonly priceId: string;
    @IsNotEmpty()
    readonly successUrl: string;
    @IsNotEmpty()
    readonly cancelUrl: string;
    readonly customerId: string;
    readonly affiliateId: string;

    @IsOptional()
    @IsNumber()
    taxAmountToCollect?: number;

    @IsOptional()
    @IsNumber()
    preTaxAmount?: number;

    @IsOptional()
    @IsString()
    taxCountry?: Stripe.Checkout.SessionCreateParams.ShippingAddressCollection.AllowedCountry;

    @IsString()
    coupon: string;

    @IsString()
    fbclid: string;

    @IsString()
    fbp: string;
}

export class ApplyCouponForActiveUserDTO {
    @IsString()
    coupon: string;
}

export class CancelSubscriptionDTO {
    @IsNotEmpty()
    readonly subscriptionId: string;
}

class RevenueCatEvent {
    @IsOptional() @IsArray() @IsString({ each: true }) aliases?: string[];
    @IsOptional() @IsString() app_id?: string;
    @IsOptional() @IsString() app_user_id?: string;
    @IsOptional() @IsNumber() commission_percentage?: number;
    @IsOptional() @IsString() country_code?: string;
    @IsOptional() @IsString() currency?: string;
    @IsOptional() @IsString() entitlement_id?: string;
    @IsOptional() @IsArray() @IsString({ each: true }) entitlement_ids?: string[];
    @IsOptional() @IsString() environment?: string;
    @IsOptional() @IsNumber() event_timestamp_ms?: number;
    @IsOptional() @IsNumber() expiration_at_ms?: number;
    @IsOptional() @IsString() id?: string;
    @IsOptional() is_family_share?: boolean;
    @IsOptional() metadata?: any;
    @IsOptional() @IsString() offer_code?: string;
    @IsOptional() @IsString() original_app_user_id?: string;
    @IsOptional() @IsString() original_transaction_id?: string;
    @IsOptional() @IsString() period_type?: string;
    @IsOptional() @IsString() presented_offering_id?: string;
    @IsOptional() @IsNumber() price?: number;
    @IsOptional() @IsNumber() price_in_purchased_currency?: number;
    @IsOptional() @IsString() product_id?: string;
    @IsOptional() @IsNumber() purchased_at_ms?: number;
    @IsOptional() @IsNumber() renewal_number?: number;
    @IsOptional() @IsString() store?: string;
    @IsOptional() @IsString() new_product_id?: string;

    @IsOptional()
    @IsObject()
    subscriber_attributes?: Record<string, any>;

    @IsOptional() @IsNumber() takehome_percentage?: number;
    @IsOptional() @IsNumber() tax_percentage?: number;
    @IsOptional() @IsString() transaction_id?: string;
    @IsOptional() @IsString() type?: string;
}

export class RevenueCatWebhookDto {
    @IsString()
    api_version: string;

    @ValidateNested()
    @Type(() => RevenueCatEvent)
    event: RevenueCatEvent;
}


export class RestoreMobileSubscriptionDto {
    @IsString()
    product_id: string;

    @IsBoolean()
    is_active: boolean;

    @IsBoolean()
    is_trial: boolean;

    @IsBoolean()
    is_to_be_canceled: boolean;

    @IsNumber()
    purchase_date: number;

    @IsBoolean()
    has_queued_subscription_change: boolean;

    @IsNumber()
    expiration_date: number;

    @IsEnum(PlatformTransaction)
    platform: PlatformTransaction;
}
