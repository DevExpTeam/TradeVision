import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
    DailyPNLEntity,
    ExecutionEntity,
    ScreenerEntity,
    StockSplitEntity,
    TradeEntity,
    UserEntity
} from '@optionswatch/entities';
import { StockSplitsService } from './stock_splits.service';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            TradeEntity,
            UserEntity,
            ScreenerEntity,
            ExecutionEntity,
            DailyPNLEntity,
            StockSplitEntity
        ])
    ],
    controllers: [],
    providers: [StockSplitsService],
    exports: [TypeOrmModule, StockSplitsService]
})
export class StockSplitsServiceModule {}
