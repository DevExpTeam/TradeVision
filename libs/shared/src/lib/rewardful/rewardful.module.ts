import { Module } from '@nestjs/common';
import { MailService } from '../mail';
import { StripeServiceModule } from '../stripe';
import { RewardfulService } from './rewardful.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SubscriptionEntity, UserEntity } from '@optionswatch/entities';
import { UserServiceModule } from '../user';
import { RewardfulApiServiceModule } from '../rewardfulApi';

@Module({
    imports: [
        TypeOrmModule.forFeature([UserEntity, SubscriptionEntity]),
        UserServiceModule,
        StripeServiceModule,
        RewardfulApiServiceModule
    ],
    providers: [MailService, RewardfulService],
    exports: [RewardfulService]
})
export class RewardfulServiceModule {}
