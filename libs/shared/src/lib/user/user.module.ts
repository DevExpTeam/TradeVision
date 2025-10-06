import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
    UserEntity,
    AccountEntity,
    SessionEntity,
    VerificationTokenEntity,
    SubscriptionEntity,
    UsersEmailTokenEntity,
    WatchlistEntity,
    JoinUsersToWatchlistEntity,
    JoinWatchlistToScreenerEntity, IapPaymentsEntity
} from '@optionswatch/entities';
import { UserService } from './user.service';
import { MailService } from '../mail';
import { FirebaseService } from '../firebase';
import { MixpanelService } from '../mixpanel';
import { OneSignalService } from '../oneSignal';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            UserEntity,
            AccountEntity,
            SessionEntity,
            VerificationTokenEntity,
            SubscriptionEntity,
            IapPaymentsEntity,
            UsersEmailTokenEntity,
            WatchlistEntity,
            JoinUsersToWatchlistEntity,
            JoinWatchlistToScreenerEntity
        ])
    ],
    providers: [UserService, MailService, FirebaseService, MixpanelService, OneSignalService],
    exports: [TypeOrmModule, UserService]
})
export class UserServiceModule {}
