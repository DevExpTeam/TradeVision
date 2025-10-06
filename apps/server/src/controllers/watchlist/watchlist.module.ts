import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScreenerEntity, WatchlistEntity, JoinWatchlistToScreenerEntity } from '@optionswatch/entities';
import { WatchlistController } from './watchlist.controller';
import { StockWatchlistService, WatchlistService } from '@optionswatch/shared';
import { UserServiceModule } from '@optionswatch/shared';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            WatchlistEntity,
            ScreenerEntity,
            JoinWatchlistToScreenerEntity,
        ]),
        UserServiceModule
    ],
    controllers: [WatchlistController],
    providers: [WatchlistService, StockWatchlistService],
    exports: []
})
export class WatchlistControllerModule { }
