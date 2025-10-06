import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SupportResistanceHistoryEntity, ScreenerEntity, TrendsAiPredictions } from '@optionswatch/entities';
import { MailService } from '../mail';
import { FirebaseService } from '../firebase';
import { UserService, UserServiceModule } from '../user';
import { TrendsService } from './trends.service';
import { MixpanelService } from '../mixpanel';
import { BreakOutService, BreakOutServiceModule } from '../breakout';
import { FirestoreServiceModule } from '../firestore';
import { ScreenerService, ScreenerServiceModule } from '../screener';
import { OneSignalService } from '../oneSignal';

@Module({
    imports: [
        TypeOrmModule.forFeature([SupportResistanceHistoryEntity, ScreenerEntity, TrendsAiPredictions]),
        UserServiceModule,
        BreakOutServiceModule,
        FirestoreServiceModule,
        ScreenerServiceModule
    ],
    controllers: [],
    providers: [
        TrendsService,
        MailService,
        UserService,
        FirebaseService,
        MixpanelService,
        BreakOutService,
        ScreenerService,
        OneSignalService
    ],
    exports: [TypeOrmModule, TrendsService]
})
export class TrendsServiceModule {}
