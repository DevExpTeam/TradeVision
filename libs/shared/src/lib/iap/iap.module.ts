import { Module } from '@nestjs/common';
import { IAPService } from './iap.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import {IapPaymentsEntity, SubscriptionEntity} from '@optionswatch/entities';

@Module({
    imports: [TypeOrmModule.forFeature([SubscriptionEntity, IapPaymentsEntity])],
    providers: [IAPService],
    exports: [IAPService]
})
export class IAPServiceModule {}
