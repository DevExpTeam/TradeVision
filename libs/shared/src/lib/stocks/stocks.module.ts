import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
    DividendsEntity,
    EarningsEntity,
    NewsSummaryEntity,
    PopularTickerEntity,
    RecentTickerEntity,
    ScreenerEntity
} from '@optionswatch/entities';
import { StocksService } from './stocks.service';
@Module({
    imports: [
        TypeOrmModule.forFeature([
            ScreenerEntity,
            RecentTickerEntity,
            PopularTickerEntity,
            NewsSummaryEntity,
            EarningsEntity,
            DividendsEntity
        ])
    ],
    controllers: [],
    providers: [StocksService],
    exports: [TypeOrmModule, StocksService]
})
export class StocksServiceModule {}
