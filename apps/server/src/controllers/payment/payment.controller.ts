import {RequestModel, Role} from '@optionswatch/common';
import {Body, Controller, HttpException, HttpStatus, Param, Post, RawBodyRequest, Req} from '@nestjs/common';
import {
    ApplyCouponForActiveUserDTO,
    CreateBillingPortalSessionDTO,
    CreateCheckoutSessionDTO,
    IAPService, RestoreMobileSubscriptionDto, RevenueCatWebhookDto,
    StripeService
} from '@optionswatch/shared';
import {Auth} from '../../controllers/auth/auth.decorator';

@Controller({ path: 'payment' })
export class PaymentController {
    constructor(private readonly stripeService: StripeService, private readonly iapService: IAPService) {}

    @Auth(Role.User)
    @Post('/create_checkout_session')
    createCheckoutSession(@Req() request: RequestModel, @Body() body: CreateCheckoutSessionDTO) {
        const userId = request.userId;
        return this.stripeService.createCheckoutSession({ ...body, userId });
    }


    @Auth(Role.User)
    @Post('/apply_coupon_active_user')
    applyCouponCodeActiveUser(@Req() request: RequestModel, @Body() body: ApplyCouponForActiveUserDTO) {
        const userId = request.userId;
        return this.stripeService.applyCouponCodeActiveUser({ ...body, userId });
    }

    @Auth(Role.User)
    @Post('/create_billing_portal_session')
    createBillingPortalSession(@Req() request: RequestModel, @Body() body: CreateBillingPortalSessionDTO) {
        const userId = request.userId;
        return this.stripeService.createBillingPortalSession({ ...body, userId });
    }

    @Auth(Role.User)
    @Post('/cancel_subscriptions')
    cancelSubscriptions(
        @Req() request: RequestModel,
        @Body() body: Pick<CreateBillingPortalSessionDTO, 'customerId'> & { oneMonthFree: boolean }
    ) {
        const userId = request.userId;
        return this.stripeService.cancelSubscriptions({ ...body, userId });
    }

    @Auth(Role.Admin)
    @Post('/update_user_sub_from_yearly_to_monthly/:id')
    async updateSubscriptionToMonthly(@Param('id') subscriptionId: string) {
        const res = await this.stripeService.updateSubscriptionToMonthly(subscriptionId);
        if (res.status == false) {
            throw new HttpException(res.msg, HttpStatus.BAD_REQUEST);
        }
        return res.msg;
    }

    // Not need to add Auth here because this is a webhook
    @Post('/update_subscription')
    updateSubscriptionWebhook(@Req() req: RawBodyRequest<Request>) {
        const sig = req.headers['stripe-signature'] as string;
        const buf = req.rawBody;
        return this.stripeService.updateSubscriptionWebhook({ sig, buf });
    }

    @Post('/create_subscription')
    async createSubscriptionWebhook(@Req() req: RawBodyRequest<Request>) {
        const sig = req.headers['stripe-signature'] as string;
        const buf = req.rawBody as Buffer;
        return await this.stripeService.createSubscriptionWebhook({ sig, buf });
    }

    @Post('/create_manual_subscription')
    async createManualSubscription(@Body() createManualSubscriptionDto: { userEmail: string }) {
        const { userEmail } = createManualSubscriptionDto;
        if (!userEmail) {
            throw new HttpException('User Email are required', HttpStatus.BAD_REQUEST);
        }
        await this.stripeService.createManualSubscription(userEmail);

        return { status: 'success' };
    }

    @Auth(Role.User)
    @Post('/restore_subscription_mobile')
    async restoreSubscriptionMobile(
        @Req() request: RequestModel,
        @Body() data: {sub: RestoreMobileSubscriptionDto; customerInfo: any},
    ) {
        const userId = request.userId;
        return await this.iapService.restoreMobileSubscription(data, userId);
    }

    @Post('/update_subscription_mobile')
    updateMobileSubscriptionWebhook(@Body() body: RevenueCatWebhookDto) {
        return this.iapService.updateSubscriptionMobileWebhook(body.event);
    }
}
