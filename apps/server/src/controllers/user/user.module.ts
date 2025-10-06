import { Module, Global } from '@nestjs/common';
import { UserController } from './user.controller';
import {
    FacebookPixelService,
    MixpanelService,
    OneSignalService,
    RewardfulApiServiceModule,
    UserService,
    UserServiceModule
} from '@optionswatch/shared';
import { StripeService } from '@optionswatch/shared';
import { MailService } from '@optionswatch/shared';
import { FirebaseService } from '@optionswatch/shared';

@Global()
@Module({
    imports: [UserServiceModule, RewardfulApiServiceModule],
    controllers: [UserController],
    providers: [UserService, StripeService, MailService, FirebaseService, MixpanelService, OneSignalService, FacebookPixelService],
    exports: []
})
export class UserControllerModule {}
