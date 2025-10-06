import { Module } from '@nestjs/common';
import {
    BreakOutService,
    BreakOutServiceModule,
    FirestoreService,
    FirestoreServiceModule,
    OptionsService,
    OptionsServiceModule,
    ScreenerService,
    ScreenerServiceModule,
    StocksService,
    UserServiceModule
} from '@optionswatch/shared';
import { OptionsController } from './options.controller';

@Module({
    imports: [UserServiceModule, OptionsServiceModule, ScreenerServiceModule, BreakOutServiceModule, FirestoreServiceModule],
    controllers: [OptionsController],
    providers: [
        OptionsService,
        StocksService,
        ScreenerService,
        BreakOutService,
        FirestoreService
    ],
    exports: []
})
export class OptionsControllerModule {}
