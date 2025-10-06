import { Module } from '@nestjs/common';
import { MailService } from './mail.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SubscriptionEntity, UserEntity } from '@optionswatch/entities';

@Module({
    imports: [TypeOrmModule.forFeature([UserEntity, SubscriptionEntity])],
    controllers: [],
    providers: [MailService],
    exports: [TypeOrmModule, MailService]
})
export class MailServiceModule {}
