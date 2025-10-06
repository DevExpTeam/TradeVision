import { In } from 'typeorm';
import users from '../fixtures/users.json';
import subscriptions from '../fixtures/subscriptions.json';
import screeners from '../fixtures/screeners.json';
import watchlists from '../fixtures/watchlists.json';
import joinWatchlistToScreener from '../fixtures/join-watchlist-to-screener.json';
import joinWatchlistToUsers from '../fixtures/join-watchlist-to-users.json';
import {
    JoinUsersToWatchlistEntity,
    JoinWatchlistToScreenerEntity,
    SessionEntity,
    SubscriptionEntity,
    UserEntity,
    WatchlistEntity,
    ScreenerEntity
} from '@optionswatch/entities';
import { CreateSessionDTO } from '@optionswatch/shared';
import datasource from '../src/config/datasource';

export { users, subscriptions, watchlists, joinWatchlistToScreener, screeners };

export class TestHelper {
    usersRepository = datasource.getRepository<UserEntity>(UserEntity);
    watchlistsRepository = datasource.getRepository<WatchlistEntity>(WatchlistEntity);
    screenerRepository = datasource.getRepository<ScreenerEntity>(ScreenerEntity);
    joinWatchlistToScreenerRepository =
        datasource.getRepository<JoinWatchlistToScreenerEntity>(JoinWatchlistToScreenerEntity);
    joinUsersToWatchlistRepository = datasource.getRepository<JoinUsersToWatchlistEntity>(JoinUsersToWatchlistEntity);
    subscriptionRepository = datasource.getRepository<SubscriptionEntity>(SubscriptionEntity);
    sessionRepository = datasource.getRepository<SessionEntity>(SessionEntity);

    async setDefaultUsers() {
        await this.usersRepository.save(users as unknown as UserEntity[]);
    }

    async setDefaultWatchlists() {
        await this.watchlistsRepository.save(watchlists as WatchlistEntity[]);
    }

    async setDefaultScreener() {
        await this.screenerRepository.save(screeners);
    }

    async setDefaultJoinWatchlistsToWatchlistItems() {
        await this.joinWatchlistToScreenerRepository.save(joinWatchlistToScreener as JoinWatchlistToScreenerEntity[]);
    }

    async setDefaultJoinWatchlistsToUsers() {
        await this.joinUsersToWatchlistRepository.save(joinWatchlistToUsers as JoinUsersToWatchlistEntity[]);
    }

    async setDefaultWatchlistsWithScreener() {
        await this.setDefaultWatchlists();
        await this.setDefaultScreener();
        await this.setDefaultJoinWatchlistsToWatchlistItems();
        await this.setDefaultJoinWatchlistsToUsers();
    }

    async getWatchlistItems(watchlistId: string) {
        const joinItems = await this.joinWatchlistToScreenerRepository.find({
            where: { watchlist_id: watchlistId }
        });
        const ids = joinItems.map((i) => i.screener_id);
        return this.screenerRepository.find({ where: { symbol: In(ids) } });
    }

    async getJoinWatchlistToItems(watchlistId: string) {
        return this.joinWatchlistToScreenerRepository.find({ where: { watchlist_id: watchlistId } });
    }

    async getJoinWatchlistToUsers(watchlistId: string) {
        return this.joinUsersToWatchlistRepository.find({ where: { watchlist_id: watchlistId } });
    }

    async setDefaultSubscriptions() {
        await this.subscriptionRepository.save(subscriptions as unknown as SubscriptionEntity[]);
    }

    async createSession(data: CreateSessionDTO) {
        const session = new SessionEntity();
        Object.assign(session, data);
        return this.sessionRepository.save(session);
    }

    async getUserSessions(userId: string) {
        return this.sessionRepository.find({ where: { userId } });
    }

    async getUserSubscriptions(userId: string) {
        return this.subscriptionRepository.find({ where: { userId } });
    }

    async getUserById(userId: string) {
        return this.usersRepository.findOne({ where: { id: userId } });
    }

    async getUserOwnedWatchlists(userId: string) {
        return this.watchlistsRepository.find({ where: { owner: { id: userId } } });
    }

    async clearDatabase() {
        const models = [
            'users',
            'subscriptions',
            'watchlist',
            'screener',
            'join_users_to_watchlist',
            'join_watchlist_to_screener',
            'sessions'
        ];

        await datasource.query(`TRUNCATE TABLE ${models.map((m) => `"${m}"`).join(', ')} restart identity CASCADE;`);
    }

    async connectDatabase() {
        await datasource.initialize();
    }

    async disconnectDatabase() {
        await datasource.destroy();
    }
}
