import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
    CustomTradeStrategyEntity,
    DailyPNLEntity,
    ExecutionEntity,
    ScreenerEntity,
    TradeEntity,
    UserEntity
} from '@optionswatch/entities';
import { TradesService } from './trades.service';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            TradeEntity,
            UserEntity,
            ScreenerEntity,
            ExecutionEntity,
            DailyPNLEntity,
            CustomTradeStrategyEntity
        ])
    ],
    controllers: [],
    providers: [TradesService],
    exports: [TypeOrmModule, TradesService]
})
export class TradesServiceModule {}
