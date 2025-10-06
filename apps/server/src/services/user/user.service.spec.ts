import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StripeService, UserService } from '@optionswatch/shared';
import { getEpochFromStartEndDates } from '@optionswatch/utils';
import { TestHelper } from '../../../tests/TestHelper';
import { typeOrmModuleOptions } from '../../config/orm.config';
import { UserControllerModule } from '../../controllers/user/user.module';

const testHelper = new TestHelper();

jest.mock('mixpanel', () => ({
    init: jest.fn().mockReturnValue({
        track: jest.fn(),
        people: {
            set: jest.fn(),
        },
    }),
}));

const mockStripeService = {
    deleteCustomer: jest.fn()
};
const spies = { getEpochFromStartEndDates };
describe('User service', () => {
    let app: TestingModule;
    let userService: UserService;

    beforeAll(async () => {
        await testHelper.connectDatabase();
        app = await Test.createTestingModule({
            imports: [TypeOrmModule.forRoot(typeOrmModuleOptions), UserControllerModule],
            providers: [StripeService]
        })
            .overrideProvider(StripeService)
            .useValue(mockStripeService)
            .compile();

        userService = app.get<UserService>(UserService);

        jest.spyOn(spies, 'getEpochFromStartEndDates').mockImplementation(() => [4, 7]);
    });

    test('should be defined', () => {
        expect(1).toBeDefined();
    })

    // describe('deleteUser', () => {
    //     const userId = users[0].id;
    //     beforeEach(async () => {
    //         await testHelper.clearDatabase();
    //         await testHelper.setDefaultUsers();
    //         await testHelper.setDefaultSubscriptions();
    //         await testHelper.setDefaultWatchlistsWithScreener();
    //     });
    //     test('should throw error if user not exists', async () => {
    //         const notExists = '02c14a01-136c-400b-a3ca-9cb71d074077';
    //         try {
    //             await userService.deleteUser(notExists);
    //             throw new Error('Test failed');
    //         } catch (e: any) {
    //             expect(e.message).toEqual(`User with id ${notExists} not found !`);
    //             expect(e.response.statusCode).toEqual(502);
    //         }
    //     });

    //     test('should delete user sessions', async () => {
    //         // create 2 sessions
    //         await Promise.all([
    //             testHelper.createSession({
    //                 expires: '3d',
    //                 sessionToken: '1',
    //                 userId
    //             }),
    //             testHelper.createSession({
    //                 expires: '3d',
    //                 sessionToken: '2',
    //                 userId
    //             })
    //         ]);
    //         await userService.deleteUser(userId);
    //         const sessions = await testHelper.getUserSessions(userId);

    //         expect(sessions.length).toEqual(0);
    //     });

    //     test('should delete user watchlists', async () => {
    //         await userService.deleteUser(userId);

    //         const ownedWatchlists = await testHelper.getUserOwnedWatchlists(userId);
    //         expect(ownedWatchlists.length).toEqual(0);
    //     });

    //     test('should delete items in watchlist join items table', async () => {
    //         const watchlistId = watchlists[0].id;
    //         await userService.deleteUser(userId);
    //         const joins = await testHelper.getJoinWatchlistToItems(watchlistId);
    //         expect(joins.length).toEqual(0);
    //     });

    //     test('should delete items in watchlist join users table', async () => {
    //         const watchlistId = watchlists[0].id;
    //         await userService.deleteUser(userId);
    //         const joins = await testHelper.getJoinWatchlistToUsers(watchlistId);
    //         expect(joins.length).toEqual(0);
    //     });

    //     // ticket engagement test is omitted as tickets will be deprecated

    //     test('should delete all user subscriptions', async () => {
    //         await userService.deleteUser(userId);
    //         const subs = await testHelper.getUserSubscriptions(userId);
    //         expect(subs.length).toEqual(0);
    //     });

    //     test('should delete user', async () => {
    //         await userService.deleteUser(userId);
    //         const userInDb = await testHelper.getUserById(userId);

    //         expect(userInDb).toBeNull();
    //     });
    // });

    afterAll(async () => {
        await testHelper.clearDatabase();
        await testHelper.disconnectDatabase();
        await app.close();
    });
});
