import { Module } from '@nestjs/common';
import {
    MailService,
    MixpanelService,
    RewardfulApiServiceModule,
    StripeServiceModule,
    IAPService,
    UserServiceModule, OneSignalService, FacebookPixelService
} from '@optionswatch/shared';
import { StripeService } from '@optionswatch/shared';
import { UserService } from '@optionswatch/shared';
import { FirebaseService } from '@optionswatch/shared';
import { PaymentController } from './payment.controller';

@Module({
    imports: [UserServiceModule, StripeServiceModule, RewardfulApiServiceModule],
    controllers: [PaymentController],
    providers: [StripeService, MailService, UserService, FirebaseService, MixpanelService, IAPService, OneSignalService, FacebookPixelService],
    exports: []
})
export class PaymentControllerModule {}
