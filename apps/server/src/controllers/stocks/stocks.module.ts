import { Module } from '@nestjs/common';
import {
    BreakOutService,
    BreakOutServiceModule,
    FirestoreService,
    FirestoreServiceModule,
    StocksService,
    StocksServiceModule,
    UserServiceModule
} from '@optionswatch/shared';
import { StocksController } from '../stocks/stocks.controller';

@Module({
    imports: [UserServiceModule, StocksServiceModule, BreakOutServiceModule, FirestoreServiceModule],
    controllers: [StocksController],
    providers: [StocksService, BreakOutService, FirestoreService],
    exports: []
})
export class StocksControllerModule {}
