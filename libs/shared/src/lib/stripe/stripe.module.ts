import { Module } from '@nestjs/common';
import { UserService, UserServiceModule } from '../user';
import { MailService } from '../mail';
import { StripeService } from './stripe.service';
import { FirebaseService } from '../firebase';
import { MixpanelService, MixpanelServiceModule } from '../mixpanel';
import { RewardfulApiServiceModule } from '../rewardfulApi';
import { OneSignalService } from '../oneSignal';
import { FacebookPixelService } from '../facebookPixel';

@Module({
    imports: [UserServiceModule, MixpanelServiceModule, RewardfulApiServiceModule],
    controllers: [],
    providers: [
        StripeService,
        MailService,
        UserService,
        FirebaseService,
        MixpanelService,
        OneSignalService,
        FacebookPixelService
    ],
    exports: [StripeService]
})
export class StripeServiceModule {}
