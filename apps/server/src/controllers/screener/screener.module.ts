import { Module } from '@nestjs/common';
import { BreakOutService, BreakOutServiceModule, FirestoreService, FirestoreServiceModule, ScreenerService, ScreenerServiceModule, UserServiceModule } from '@optionswatch/shared';
import { ScreenerController } from './screener.controller';

@Module({
    imports: [UserServiceModule, ScreenerServiceModule, BreakOutServiceModule, FirestoreServiceModule],
    controllers: [ScreenerController],
    providers: [ScreenerService, BreakOutService, FirestoreService],
    exports: []
})
export class ScreenerControllerModule {}
