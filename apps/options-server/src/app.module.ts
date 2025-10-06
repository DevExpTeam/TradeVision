import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SharedRedisModule, config, config as configuration } from '@optionswatch/shared';
import { AppController } from './app.controller';
import { AppService } from './app.service';

const envConfig = config();
console.log(envConfig.nodeEnv);

const BASE_DEPENDENCIES = [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
    SharedRedisModule.forRoot(envConfig)
];

@Module({
    imports: BASE_DEPENDENCIES,
    controllers: [AppController],
    providers: [AppService]
})
export class AppModule {}
