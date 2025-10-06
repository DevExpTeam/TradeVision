import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query, Req } from '@nestjs/common';
import { RequestModel } from '@optionswatch/common';
import { Auth } from '../auth/auth.decorator';
import { Role } from '@optionswatch/common';
import {
    AddWatchlistStockItemDto,
    CreateWatchlistDto,
    UpdateWatchlistArrayDto,
    UpdateWatchlistDto,
    UpdateWatchlistItemsDto
} from '@optionswatch/shared';
import { QueryRequired } from '../../decorators/queryRequired.decorator';
import { StockWatchlistService, WatchlistService } from '@optionswatch/shared';
import { WatchlistItemType } from '@optionswatch/common';

@Controller('watchlist')
export class WatchlistController {
    constructor(
        private readonly watchlistService: WatchlistService,
        private readonly stockWatchlistService: StockWatchlistService
    ) {}

    // ****************************************************************************************************
    // WATCHLIST ENDPOINTS
    // ****************************************************************************************************
    @Get('/public')
    getWatchlists(@QueryRequired('watchlist_type') watchlistTypeString: string) {
        const watchlistType = this.watchlistService.checkWatchlistType(watchlistTypeString);
        if (watchlistType == WatchlistItemType.STOCK) {
            return this.stockWatchlistService.getStockWatchlists();
        }
        return [];
    }

    @Auth(Role.User)
    @Get('/')
    getWatchlistsAuth(
        @Req() request: RequestModel,
        @QueryRequired('watchlist_type') watchlistTypeString: string,
        @Query('create_first_watchlist') createFirstWatchlist?: boolean,
        @Query('private_only') privateOnly?: boolean
    ) {
        const userId = request.userId;
        const watchlistType = this.watchlistService.checkWatchlistType(watchlistTypeString);
        if (watchlistType == WatchlistItemType.STOCK) {
            return this.stockWatchlistService.getStockWatchlists(userId, createFirstWatchlist, privateOnly);
        }
        return [];
    }

    @Auth(Role.User)
    @Post('/')
    createWatchlist(@Req() request: RequestModel, @Body() body: CreateWatchlistDto) {
        const userId = request.userId;
        return this.watchlistService.createWatchlist(userId, body);
    }

    @Auth(Role.User)
    @Post('/bulk_update')
    updatedWatchlists(@Req() request: RequestModel, @Body() body: UpdateWatchlistArrayDto) {
        const userId = request.userId;
        return this.watchlistService.updateWatchlists(userId, body);
    }

    @Auth(Role.User)
    @Delete('/:watchlist_id')
    deleteWatchlist(@Req() request: RequestModel, @Param('watchlist_id') watchlistId: string) {
        const userId = request.userId;
        return this.watchlistService.deleteWatchlist(userId, watchlistId);
    }

    @Auth(Role.User)
    @Patch('/:watchlist_id')
    updateWatchlist(
        @Req() request: RequestModel,
        @Param('watchlist_id') watchlistId: string,
        @Body() body: UpdateWatchlistDto
    ) {
        const userId = request.userId;
        return this.watchlistService.updateWatchlist(userId, watchlistId, body);
    }

    // ****************************************************************************************************
    // WATCHLIST ITEMS ENDPOINTS
    // ****************************************************************************************************
    @Get('/items/public')
    getWatchlistItems(
        @QueryRequired('watchlist_type') watchlistTypeString: string,
        @QueryRequired('watchlist_id') watchlistId: string
    ) {
        const watchlistType = this.watchlistService.checkWatchlistType(watchlistTypeString);
        if (watchlistType == WatchlistItemType.STOCK) {
            return this.stockWatchlistService.getStockItems(watchlistId);
        }
        return [];
    }

    // To be deprecated
    @Auth(Role.User)
    @Get('/items/auth')
    getWatchlistItemsAuthToDeprecate(
        @Req() request: RequestModel,
        @QueryRequired('watchlist_type') watchlistTypeString: string,
        @QueryRequired('watchlist_id') watchlistId: string
    ) {
        const userId = request.userId;
        const watchlistType = this.watchlistService.checkWatchlistType(watchlistTypeString);
        if (watchlistType == WatchlistItemType.STOCK) {
            return this.stockWatchlistService.getStockItems(watchlistId, userId);
        }
        return [];
    }

    @Auth(Role.User)
    @Get('/items')
    getWatchlistItemsAuth(
        @Req() request: RequestModel,
        @QueryRequired('watchlist_type') watchlistTypeString: string,
        @QueryRequired('watchlist_id') watchlistId: string
    ) {
        const userId = request.userId;
        const watchlistType = this.watchlistService.checkWatchlistType(watchlistTypeString);
        if (watchlistType == WatchlistItemType.STOCK) {
            return this.stockWatchlistService.getStockItems(watchlistId, userId);
        }
        return [];
    }

    @Auth(Role.User)
    @Get('/:watchlist_id/item/:item_id')
    getWatchlistItem(@Param('watchlist_id') watchlistId: string, @Query('item_id') itemId: string) {
        return this.watchlistService.checkIfSingleItemExistsInWatchlist(watchlistId, itemId);
    }

    @Auth(Role.User)
    @Delete('/:watchlist_id/item/:item_id')
    removeSingleItemFromWatchlist(@Param('watchlist_id') watchlistId: string, @Param('item_id') itemId: string) {
        return this.watchlistService.removeSingleItemFromWatchlist(watchlistId, itemId);
    }

    @Auth(Role.User)
    @Patch('/items/update')
    updateItemInWatchlist(@Query('watchlist_id') watchlistId: string, @Body() body: UpdateWatchlistItemsDto) {
        return this.watchlistService.updateItemsInWatchlist(watchlistId, body);
    }

    @Auth(Role.User)
    @Delete('/:watchlist_id/items')
    removeAllItemsFromWatchlist(@Param('watchlist_id') watchlistId: string) {
        return this.watchlistService.removeAllItemsFromWatchlist(watchlistId);
    }

    // ****************************************************************************************************
    // STOCK WATCHLIST ITEMS ENDPOINTS
    // ****************************************************************************************************
    @Auth(Role.User)
    @Put('/items/stocks/add')
    addStockItemArrayToWatchlist(@Query('watchlist_id') watchlistId: string, @Body() body: AddWatchlistStockItemDto) {
        return this.stockWatchlistService.addStockItemArrayToWatchlist(watchlistId, body.stockSymbolArray);
    }

    @Auth(Role.User)
    @Put('/items/stocks/refresh')
    refreshStockItemArrayInWatchlist(
        @Query('watchlist_id') watchlistId: string,
        @Body() body: AddWatchlistStockItemDto
    ) {
        return this.stockWatchlistService.refreshStockItemArrayInWatchlist(watchlistId, body.stockSymbolArray);
    }
}
