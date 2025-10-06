import { config } from '@optionswatch/shared';
import { resolve } from 'path';
import { PostgresConnectionOptions } from 'typeorm/driver/postgres/PostgresConnectionOptions';
import { SeederOptions } from 'typeorm-extension';
import { getOrmConfiguration } from '@optionswatch/shared';

const envConfig = config();
console.log(process.env.NODE_ENV);

const databaseUrl = envConfig.nodeEnv === 'test' ? envConfig.testDatabaseUrl : envConfig.databaseUrl;

const migrationsFolder = resolve(__dirname, '..', 'db', 'migrations');
const migrationsPath = `${migrationsFolder}/*.ts`;
// const migrationsPath = ['production', 'sandbox', 'staging'].includes(envConfig.nodeEnv)
//     ? `${migrationsFolder}/*.js`
//     : `${migrationsFolder}/*.ts`;

const seedsFolder = resolve(__dirname, '..', 'db', 'seeds');
const seedsPath = `${seedsFolder}/*.ts`;
// const seedsPath = ['production', 'sandbox', 'staging'].includes(envConfig.nodeEnv)
//     ? `${seedsFolder}/*.js`
//     : `${seedsFolder}/*.ts`;

export const typeOrmModuleOptions: PostgresConnectionOptions & SeederOptions = getOrmConfiguration({
    databaseUrl,
    migrationsPath,
    seedsPath
});
