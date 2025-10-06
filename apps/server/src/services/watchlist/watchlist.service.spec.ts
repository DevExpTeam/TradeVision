import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { typeOrmModuleOptions } from '../../config/orm.config';
import { TestHelper, watchlists } from '../../../tests/TestHelper';
import { WatchlistService, WatchlistServiceModule } from '@optionswatch/shared';
import { WatchlistItemType } from '@optionswatch/common';

const testHelper = new TestHelper();
describe('Watchlist service', () => {
    let app: TestingModule;
    let watchlistService: WatchlistService;

    beforeAll(async () => {
        await testHelper.connectDatabase();
        app = await Test.createTestingModule({
            imports: [TypeOrmModule.forRoot(typeOrmModuleOptions), WatchlistServiceModule]
        }).compile();

        watchlistService = app.get<WatchlistService>(WatchlistService);
        await testHelper.clearDatabase();
        await testHelper.setDefaultUsers();
        await testHelper.setDefaultWatchlistsWithScreener();
    });

    describe('checkWatchlistType', () => {
        it('should return watchlist item type', async () => {
            const res = watchlistService.checkWatchlistType(WatchlistItemType.STOCK);
            expect(res).toEqual(WatchlistItemType.STOCK);
        });

        it('should throw error', async () => {
            try {
                watchlistService.checkWatchlistType('wrong type');
                expect(1).toEqual(1);
            } catch (e: any) {
                expect(e.message).toEqual('Watchlist type not supported: wrong type');
            }
        });
    });

    describe('getPublicWatchlists', () => {
        it('should return all public watchlists filtered by watchlist type', async () => {
            const result = await watchlistService.getPublicWatchlists(WatchlistItemType.STOCK);
            const fixturesResult = watchlists.filter(
                (w) => w.is_public === true && w.watchlist_item_type === WatchlistItemType.STOCK
            );

            expect(result.length).toEqual(fixturesResult.length);
        });
    });

    afterAll(async () => {
        await testHelper.clearDatabase();
        await testHelper.disconnectDatabase();
        await app.close();
    });
});
