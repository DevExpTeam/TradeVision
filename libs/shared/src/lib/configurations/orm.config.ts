import {
    AccountEntity,
    DailyPNLEntity,
    DrawingsEntity,
    ExecutionEntity,
    JoinUsersToWatchlistEntity,
    JoinWatchlistToScreenerEntity,
    PopularTickerEntity,
    RecentTickerEntity,
    SupportResistanceHistoryEntity,
    ScreenerEntity,
    SessionEntity,
    SubscribeEntity,
    SubscriptionEntity,
    TradeEntity,
    TrendsAiPredictions,
    TutorialsEntity,
    UnusualTradeEntity,
    UpdatesEntity,
    EventEntity,
    UserEntity,
    UsersEmailTokenEntity,
    VerificationTokenEntity,
    WatchlistEntity,
    StockSplitEntity,
    CustomTradeStrategyEntity,
    NewsSummaryEntity,
    EarningsEntity,
    DividendsEntity,
    IapPaymentsEntity,
	EconomicsEntity
} from '@optionswatch/entities';

import { SeederOptions } from 'typeorm-extension';
import { PostgresConnectionOptions } from 'typeorm/driver/postgres/PostgresConnectionOptions';

export function getOrmConfiguration({
    databaseUrl,
    migrationsPath,
    seedsPath
}: {
    databaseUrl: string;
    migrationsPath: string;
    seedsPath: string;
}) {
    const typeOrmModuleOptions: PostgresConnectionOptions & SeederOptions = {
        type: 'postgres',
        url: databaseUrl,
        ssl: !databaseUrl?.includes('localhost') ? { rejectUnauthorized: false } : undefined,
        entities: [
            ScreenerEntity,
            UserEntity,
            AccountEntity,
            SessionEntity,
            VerificationTokenEntity,
            SubscriptionEntity,
            UsersEmailTokenEntity,
            SubscribeEntity,
            WatchlistEntity,
            JoinUsersToWatchlistEntity,
            JoinWatchlistToScreenerEntity,
            UnusualTradeEntity,
            DrawingsEntity,
            SupportResistanceHistoryEntity,
            PopularTickerEntity,
            RecentTickerEntity,
            UpdatesEntity,
            EventEntity,
            TrendsAiPredictions,
            TradeEntity,
            ExecutionEntity,
            DailyPNLEntity,
            TutorialsEntity,
            StockSplitEntity,
            CustomTradeStrategyEntity,
            NewsSummaryEntity,
            EarningsEntity,
            DividendsEntity,
            IapPaymentsEntity,
			EconomicsEntity
        ],
        migrationsTableName: 'migrations',
        migrations: [migrationsPath],
        // migrationsRun: true,
        // autoLoadEntities: true
        // synchronize: true,

        // seeder options
        seeds: [seedsPath],
        seedTableName: 'seeds'
    };

    return typeOrmModuleOptions;
}
