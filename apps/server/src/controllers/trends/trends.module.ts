import { Module } from '@nestjs/common';
import { TrendsController } from './trends.controller';
import { BreakOutService, BreakOutServiceModule, FirestoreService, FirestoreServiceModule, MailService, MailServiceModule, ScreenerService, ScreenerServiceModule, TrendsService, TrendsServiceModule, UserServiceModule } from '@optionswatch/shared';

@Module({
    imports: [
        UserServiceModule,
        TrendsServiceModule,
        MailServiceModule,
        ScreenerServiceModule,
        BreakOutServiceModule,
        FirestoreServiceModule
    ],
    controllers: [TrendsController],
    providers: [TrendsService, MailService, ScreenerService, BreakOutService, FirestoreService],
    exports: []
})
export class TrendsControllerModule {}
