import { Injectable } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { watchlistDefaultSort, WatchlistItemType } from '@optionswatch/common';
import { ScreenerEntity, UserEntity, WatchlistEntity, JoinWatchlistToScreenerEntity } from '@optionswatch/entities';
import { Base64OptionTrade } from '@optionswatch/common';
import { ScreenerRecord } from '@optionswatch/common';
import { Role } from '@optionswatch/common';
import {
    CreateWatchlistDto,
    UpdateWatchlistArrayDto,
    UpdateWatchlistDto,
    UpdateWatchlistItemsDto
} from '../dto/watchlist.dto';
import _ from 'lodash';
import { In, Repository, DataSource } from 'typeorm';

@Injectable()
export class WatchlistService {
    constructor(
        @InjectRepository(UserEntity)
        public userRepository: Repository<UserEntity>,

        @InjectRepository(WatchlistEntity)
        public watchlistRepository: Repository<WatchlistEntity>,

        @InjectRepository(ScreenerEntity)
        public screenerRepository: Repository<ScreenerEntity>,

        @InjectRepository(JoinWatchlistToScreenerEntity)
        public joinWatchlistToScreenerRepository: Repository<JoinWatchlistToScreenerEntity>,

        @InjectDataSource() protected readonly dataSource: DataSource
    ) {}

    checkWatchlistType(watchlistType: string): WatchlistItemType {
        if (!Object.values(WatchlistItemType).includes(watchlistType as WatchlistItemType)) {
            throw new Error(`Watchlist type not supported: ${watchlistType}`);
        }
        return watchlistType as WatchlistItemType;
    }

    async getPublicWatchlists(watchlistType: WatchlistItemType) {
        const defaultWatchlistArray = await this.watchlistRepository.find({
            where: { watchlist_item_type: watchlistType, is_public: true },
            order: { createdAt: 'ASC' }
        });
        return defaultWatchlistArray.map((watchlist) => {
            return {
                id: watchlist.id,
                name: watchlist.name,
                isPublic: true,
                order: watchlist.order,
                color: watchlist.color
            };
        });
    }

    async getPrivateWatchlists(watchlistType: WatchlistItemType, userId: string, createFirstWatchlist?: boolean) {
        const myWatchlistArray = await this.watchlistRepository.find({
            where: {
                owner: { id: userId },
                watchlist_item_type: watchlistType,
                is_public: false
            },
            relations: ['owner'],
            order: { order: 'ASC' }
        });
        if (myWatchlistArray.length === 0 && createFirstWatchlist) {
            const isStockWatchlist = watchlistType === WatchlistItemType.STOCK;
            const firstWatchlist = await this.createWatchlist(userId, {
                name: isStockWatchlist ? 'My First Watchlist' : 'All Trades',
                color: '#FF2A2A',
                type: watchlistType,
                isPublic: false,
                signupRequired: true,
                subscriptionRequired: false,
                description: isStockWatchlist
                    ? 'This is your first watchlist. You can add stocks to this watchlist.'
                    : 'All saved trades will be shown here.',
                sort: watchlistDefaultSort
            });
            myWatchlistArray.push(firstWatchlist);
        }
        return myWatchlistArray.map((watchlist) => {
            return {
                id: watchlist.id,
                name: watchlist.name,
                isPublic: false,
                order: watchlist.order,
                color: watchlist.color,
                sort: watchlist.sort
            };
        });
    }

    async createWatchlist(userId: string, params: CreateWatchlistDto): Promise<WatchlistEntity> {
        const user = await this.userRepository.findOne({
            where: { id: userId }
        });
        const { name, type, isPublic, signupRequired, subscriptionRequired, description, color } = params;
        if (_.isNil(user)) {
            throw new Error('User not found');
        }
        const { maxOrder } = await this.watchlistRepository
            .createQueryBuilder('watchlist')
            .select('MAX(watchlist."order")', 'maxOrder')
            .where('watchlist."ownerId" = :ownerId', { ownerId: user.id })
            .andWhere('watchlist."watchlist_item_type" = :watchlist_item_type', {
                watchlist_item_type: type
            })
            .getRawOne();

        const isAdmin = user.role === Role.Admin;
        const watchlist = this.watchlistRepository.create({
            name,
            color,
            description,
            order: maxOrder + 1,
            is_public: isAdmin ? isPublic ?? false : false,
            signup_required: isAdmin ? signupRequired ?? true : true,
            subscription_required: isAdmin ? subscriptionRequired ?? false : false,
            watchlist_item_type: type,
            owner: user
        });
        return await this.watchlistRepository.save(watchlist);
    }

    async updateWatchlist(userId: string, watchlistId: string, body: UpdateWatchlistDto): Promise<WatchlistEntity> {
        const user = await this.userRepository.findOne({
            where: { id: userId }
        });
        if (_.isNil(user)) {
            throw new Error('User not found');
        }

        const watchlist = await this.watchlistRepository.findOne({
            where: { id: watchlistId },
            relations: ['owner']
        });

        if (!watchlist) {
            throw new Error('Watchlist not found');
        }

        if (watchlist.owner.id !== userId) {
            throw new Error('User does not own watchlist');
        }
        return await this.watchlistRepository.save(body);
    }

    async updateWatchlists(userId: string, updateWatchlistsDto: UpdateWatchlistArrayDto) {
        const { watchlists: queryWatchlists } = updateWatchlistsDto;
        const queryWatchlistIds = queryWatchlists.map((watchlist) => watchlist.id);
        const existingWatchlists = await this.watchlistRepository.find({
            where: { id: In(queryWatchlistIds) },
            relations: ['owner']
        });
        const existingWatchlistMap = new Map(existingWatchlists.map((watchlist) => [watchlist.id, watchlist]));

        // Filter out watchlist that doesn't belong to owner. Only owner has the right to update watchlist,
        // e.g. name, description, isPublic, signupRequired, subscriptionRequired, order
        const queryWatchlistsFiltered = queryWatchlists.filter((watchlist) => {
            const foundWatchlist = existingWatchlistMap.get(watchlist.id);
            if (!foundWatchlist) return false;
            if (foundWatchlist.owner.id !== userId) return false;
            return true;
        });

        const finalWatchlists = queryWatchlistsFiltered
            .map((queryWatchlist) => {
                const existingWatchlist = existingWatchlistMap.get(queryWatchlist.id);
                if (!existingWatchlist) return null;
                const { name, description, isPublic, signupRequired, subscriptionRequired, order, color } =
                    queryWatchlist;
                return this.watchlistRepository.create({
                    ...existingWatchlist,
                    name: name ?? existingWatchlist.name,
                    color: color ?? existingWatchlist.color,
                    description: description ?? existingWatchlist.description,
                    order: order ?? existingWatchlist.order,
                    is_public: isPublic ?? existingWatchlist.is_public,
                    signup_required: signupRequired ?? existingWatchlist.signup_required,
                    subscription_required: subscriptionRequired ?? existingWatchlist.subscription_required
                });
            })
            .filter((watchlist) => watchlist !== null);
        return await this.watchlistRepository.save(finalWatchlists, {
            chunk: 100
        });
    }

    async deleteWatchlist(userId: string, watchlistId: string): Promise<void> {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            const watchlist = await queryRunner.manager.findOne(WatchlistEntity, {
                where: { id: watchlistId },
                relations: ['owner']
            });
            if (_.isNil(watchlist)) {
                throw new Error('Watchlist not found');
            }
            if (watchlist.owner.id === userId) {
                await queryRunner.manager.delete(JoinWatchlistToScreenerEntity, {
                    watchlist_id: watchlistId
                });
                await queryRunner.manager.delete(WatchlistEntity, {
                    id: watchlistId
                });
            } else {
                throw new Error('User does not own watchlist');
            }
            await queryRunner.commitTransaction();
        } catch (e) {
            await queryRunner.rollbackTransaction();
            throw e;
        } finally {
            await queryRunner.release();
        }
    }

    async getWatchlistItems(args: {
        watchlistId: string;
        userId?: string;
    }): Promise<Array<JoinWatchlistToScreenerEntity | ScreenerRecord | Base64OptionTrade>> {
        const { watchlistId, userId } = args;

        const watchlist = await this.watchlistRepository.findOne({
            where: { id: watchlistId },
            relations: userId ? ['owner'] : []
        });
        if (_.isNil(watchlist)) {
            throw new Error('Watchlist not found');
        }
        const items = await this.joinWatchlistToScreenerRepository.find({
            where: { watchlist_id: watchlistId },
            order: { screener_id: 'ASC' }
        });

        // LOGGED IN
        if (userId && !watchlist.is_public && watchlist.owner.id !== userId) {
            throw new Error('User does not own watchlist');
        }
        // NOT LOGGED IN
        if (!userId && !watchlist.is_public) {
            throw new Error('Watchlist is not public');
        }
        return items;
    }

    async getWatchlistLength(watchlistId: string) {
        const watchlist = await this.watchlistRepository.findOne({
            where: { id: watchlistId }
        });
        if (_.isNil(watchlist)) {
            throw new Error('Watchlist not found');
        }
        const watchlistLength = await this.joinWatchlistToScreenerRepository.count({
            where: { watchlist_id: watchlistId }
        });
        return { watchlistLength, watchlist };
    }

    async checkIfSingleItemExistsInWatchlist(watchlistId: string, itemId: string) {
        return await this.joinWatchlistToScreenerRepository.findOne({
            where: { watchlist_id: watchlistId, screener_id: itemId }
        });
    }

    async checkIfMultipleItemsExistsInWatchlist(watchlistId: string, itemIdArray: Array<string>) {
        const foundItems = await this.joinWatchlistToScreenerRepository.find({
            where: { watchlist_id: watchlistId, screener_id: In(itemIdArray) }
        });
        const existingItemIdArray = foundItems.map((item) => item.screener_id);
        const newItemIdArray = _.difference(itemIdArray, existingItemIdArray);
        return { existingItemIdArray, newItemIdArray };
    }

    async updateItemsInWatchlist(watchlistId: string, payload: UpdateWatchlistItemsDto) {
        const { items } = payload;
        const joinWatchlistToItemArray = items.map((item) => {
            return this.joinWatchlistToScreenerRepository.create({
                watchlist_id: watchlistId,
                screener_id: item.itemId,
                order: item.order
            });
        });
        return await this.joinWatchlistToScreenerRepository.save(joinWatchlistToItemArray, {
            chunk: 100
        });
    }

    async removeAllItemsFromWatchlist(watchlistId: string): Promise<void> {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            await queryRunner.manager.delete(JoinWatchlistToScreenerEntity, {
                watchlist_id: watchlistId
            });
            await queryRunner.commitTransaction();
        } catch (e) {
            await queryRunner.rollbackTransaction();
            throw e;
        } finally {
            await queryRunner.release();
        }
    }

    async removeSingleItemFromWatchlist(watchlistId: string, itemId: string): Promise<void> {
        await this.joinWatchlistToScreenerRepository.delete({
            watchlist_id: watchlistId,
            screener_id: itemId
        });
    }
}
