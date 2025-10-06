import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SupportResistanceHistoryEntity, TrendsAiPredictions, UnusualTradeEntity } from '@optionswatch/entities';
import { BreakOutService, BreakOutServiceModule } from '../breakout';
import { FirestoreService, FirestoreServiceModule } from '../firestore';
import { ScreenerService } from '../screener';
import { StocksService, StocksServiceModule } from '../stocks';
import { UserServiceModule } from '../user';
import { OptionsService } from './options.service';

@Module({
    imports: [
        TypeOrmModule.forFeature([UnusualTradeEntity, TrendsAiPredictions, SupportResistanceHistoryEntity]),
        StocksServiceModule,
        UserServiceModule,
        BreakOutServiceModule,
        FirestoreServiceModule
    ],
    controllers: [],
    providers: [OptionsService, StocksService, ScreenerService, BreakOutService, FirestoreService],
    exports: [TypeOrmModule, OptionsService]
})
export class OptionsServiceModule {}
