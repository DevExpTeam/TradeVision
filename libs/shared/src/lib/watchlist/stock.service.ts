import { ALL_STOCK_WATCHLIST_ID, ALL_STOCK_WATCHLIST_NAME, WatchlistItemType } from '@optionswatch/common';
import { Injectable } from '@nestjs/common';
import _ from 'lodash';
import { WatchlistItemAddedResponse } from '@optionswatch/common';
import { JoinWatchlistToScreenerEntity, ScreenerEntity } from '@optionswatch/entities';
import { In } from 'typeorm';
import { WatchlistService } from './watchlist.service';
import { mapScreenerRecord } from '@optionswatch/utils';

@Injectable()
export class StockWatchlistService extends WatchlistService {
    ALL_WATCHLIST_RECORD = {
        id: ALL_STOCK_WATCHLIST_ID,
        name: ALL_STOCK_WATCHLIST_NAME,
        isPublic: true,
        order: 0,
        color: null
    };

    async getStockWatchlists(userId?: string, createFirstWatchlist?: boolean, privateOnly?: boolean) {
        const publicWatchlistArr = privateOnly ? [] : await this.getPublicWatchlists(WatchlistItemType.STOCK);
        if (userId) {
            if (!privateOnly) {
                publicWatchlistArr.push(this.ALL_WATCHLIST_RECORD);
            }
            const privateWatchlistArr = await this.getPrivateWatchlists(
                WatchlistItemType.STOCK,
                userId,
                createFirstWatchlist
            );
            return publicWatchlistArr.concat(privateWatchlistArr);
        }
        return publicWatchlistArr;
    }

    private async getAllWatchlistStockItems(userId?: string) {
        if (!userId) {
            throw new Error('User not logged in');
        }
        const recordArray = await this.screenerRepository.find();
        return recordArray.map((x) => mapScreenerRecord(x));
    }

    async getStockItems(watchlistId: string, userId?: string) {
        try {
            if (watchlistId == ALL_STOCK_WATCHLIST_ID) {
                return await this.getAllWatchlistStockItems(userId);
            }
            return await this.getWatchlistItems({ watchlistId, userId });
        } catch {
            return [];
        }
    }

    async addStockItemArrayToWatchlist(
        watchlistId: string,
        stockSymbolArray: Array<string>
    ): Promise<WatchlistItemAddedResponse> {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            const { watchlistLength: existingWatchlistLength, watchlist } = await this.getWatchlistLength(watchlistId);
            // Have to create copy of stockSymbolArray and remove duplicate tickers
            const stockSymbolUniqueArray = [...new Set(stockSymbolArray)];

            let existingItemIdArray: Array<string> = [];
            let newItemIdArray: Array<string> = stockSymbolUniqueArray;
            // Have to check if items already exist in watchlist if watchlist is not empty
            if (existingWatchlistLength > 0) {
                const existingAndNewItemIdArray = await this.checkIfMultipleItemsExistsInWatchlist(
                    watchlistId,
                    stockSymbolUniqueArray
                );
                existingItemIdArray = existingAndNewItemIdArray.existingItemIdArray;
                newItemIdArray = existingAndNewItemIdArray.newItemIdArray;
            }

            const foundStockArray = await queryRunner.manager.find(ScreenerEntity, {
                where: { symbol: In(newItemIdArray) }
            });
            const foundStockMap = new Map(foundStockArray.map((item) => [item.symbol, item]));
            const foundStockSymbolArray = foundStockArray.map((item) => item.symbol);
            const missingStockSymbolArray = _.difference(newItemIdArray, foundStockSymbolArray);

            const joinTableEntryArray = newItemIdArray.flatMap((symbol, index) => {
                const screenerEntity = foundStockMap.get(symbol);
                if (!screenerEntity) return [];
                const name = mapScreenerRecord(screenerEntity).name ?? screenerEntity.symbol;
                const joinRecord = queryRunner.manager.create(JoinWatchlistToScreenerEntity, {
                    watchlist_id: watchlistId,
                    screener_id: screenerEntity.symbol,
                    name,
                    order: existingWatchlistLength + index + 1,
                    watchlist,
                    screener: screenerEntity
                } as JoinWatchlistToScreenerEntity);
                return [joinRecord];
            });
            await queryRunner.manager.save(JoinWatchlistToScreenerEntity, joinTableEntryArray, {
                chunk: 100
            });
            await queryRunner.commitTransaction();

            return {
                data: {
                    added_size: foundStockSymbolArray.length,
                    missing: missingStockSymbolArray,
                    existing: existingItemIdArray
                }
            };
        } catch (e) {
            await queryRunner.rollbackTransaction();
            throw e;
        } finally {
            await queryRunner.release();
        }
    }

    async refreshStockItemArrayInWatchlist(watchlistId: string, stockSymbolArray: Array<string>) {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            await this.removeAllItemsFromWatchlist(watchlistId);
            const res = await this.addStockItemArrayToWatchlist(watchlistId, stockSymbolArray);
            await queryRunner.commitTransaction();
            return res;
        } catch (e) {
            await queryRunner.rollbackTransaction();
            throw e;
        } finally {
            await queryRunner.release();
        }
    }
}
