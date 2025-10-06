import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
    DividendsEntity,
    EarningsEntity,
    JoinWatchlistToScreenerEntity,
    NewsSummaryEntity,
    PopularTickerEntity,
    RecentTickerEntity,
    ScreenerEntity,
    TrendsAiPredictions,
    UserEntity
} from '@optionswatch/entities';
import { BreakOutService, BreakOutServiceModule } from '../breakout';
import { FirestoreService } from '../firestore';
import { StocksService } from '../stocks';
import { ScreenerService } from './screener.service';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            ScreenerEntity,
            RecentTickerEntity,
            PopularTickerEntity,
            UserEntity,
            JoinWatchlistToScreenerEntity,
            NewsSummaryEntity,
            TrendsAiPredictions,
            EarningsEntity,
            DividendsEntity
        ]),
        BreakOutServiceModule
    ],
    controllers: [],
    providers: [ScreenerService, StocksService, FirestoreService, BreakOutService],
    exports: [TypeOrmModule, ScreenerService]
})
export class ScreenerServiceModule {}
