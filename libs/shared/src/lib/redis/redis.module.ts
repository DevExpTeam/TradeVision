import { DynamicModule, Module } from '@nestjs/common';
import { RedisModule } from '@liaoliaots/nestjs-redis';

@Module({})
export class SharedRedisModule {
    static forRoot(envConfig: any): DynamicModule {
        const onClientCreated = (client: any) => {
            client.on('connect', () => {
                console.log(`Redis connected. ${envConfig.redisUrl}`);
            });
            client.on('error', (err: any) => {
                console.log('Redis error: ', err);
            });
        };

        const productionRedisConfig = {
            config: {
                url: envConfig.redisUrl,
                tls: { rejectUnauthorized: false },
                onClientCreated
            }
        };
        const developmentRedisConfig = {
            config: {
                url: envConfig.redisUrl,
                onClientCreated
            }
        };

        const redisConfig =
            envConfig.nodeEnv === 'development' || envConfig.serviceName === 'options-server'
                ? developmentRedisConfig
                : productionRedisConfig;

        return {
            module: SharedRedisModule,
            imports: [RedisModule.forRoot(redisConfig, true)],
            exports: [RedisModule]
        };
    }
}
