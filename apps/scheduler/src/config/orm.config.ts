import { config } from '@optionswatch/shared';
import { PostgresConnectionOptions } from 'typeorm/driver/postgres/PostgresConnectionOptions';
import { SeederOptions } from 'typeorm-extension';
import { getOrmConfiguration } from '@optionswatch/shared';

const envConfig = config();
const databaseUrl = envConfig.nodeEnv === 'test' ? envConfig.testDatabaseUrl : envConfig.databaseUrl;

export const typeOrmModuleOptions: PostgresConnectionOptions & SeederOptions = getOrmConfiguration({
    databaseUrl,
    // Scheduler must not have separate migrations, as it uses the same database.
    // If ever there will be a separate db there will be another datasource connection.
    migrationsPath: '',
    seedsPath: ''
});
