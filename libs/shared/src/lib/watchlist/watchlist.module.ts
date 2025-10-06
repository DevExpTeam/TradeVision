import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WatchlistEntity, UserEntity, ScreenerEntity, JoinWatchlistToScreenerEntity } from '@optionswatch/entities';
import { WatchlistService } from './watchlist.service';
import { StockWatchlistService } from './stock.service';

@Module({
    imports: [TypeOrmModule.forFeature([WatchlistEntity, ScreenerEntity, JoinWatchlistToScreenerEntity, UserEntity])],
    controllers: [],
    providers: [WatchlistService, StockWatchlistService],
    exports: [TypeOrmModule, WatchlistService, StockWatchlistService]
})
export class WatchlistServiceModule {}
