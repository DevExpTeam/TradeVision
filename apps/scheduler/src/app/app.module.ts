import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import {
    DatabaseModule,
    FirebaseService,
    FirebaseServiceModule,
    MailService,
    MailServiceModule,
    ScreenerServiceModule,
    SharedRedisModule,
    StripeService,
    StripeServiceModule,
    TrendsService,
    TrendsServiceModule,
    UserService,
    UserServiceModule,
    MixpanelService,
    MixpanelServiceModule,
    EventsServiceModule,
    EventsService,
    RewardfulApiServiceModule,
    OneSignalService,
    OneSignalServiceModule,
    FirestoreServiceModule,
    config as configuration,
    FacebookPixelServiceModule,
    FacebookPixelService,
    FirestoreService
} from '@optionswatch/shared';
import { typeOrmModuleOptions } from '../config/orm.config';
import { CronModule } from '../cron/cron.module';
import { ScreenerScraper } from '../screener-scraper/screener-scraper.cron';
import { AppController } from './app.controller';
import { AppService } from './app.service';

const envConfig = configuration();

const baseImports = [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
    DatabaseModule.forRoot(typeOrmModuleOptions),
    SharedRedisModule.forRoot(envConfig),
    StripeServiceModule,
    MailServiceModule,
    FirebaseServiceModule,
    TrendsServiceModule,
    OneSignalServiceModule,
    FacebookPixelServiceModule,
    ScreenerServiceModule,
    UserServiceModule,
    MixpanelServiceModule,
    EventsServiceModule,
    RewardfulApiServiceModule,
    FirestoreServiceModule
];

const productionImports = [ScheduleModule.forRoot(), CronModule];
const stagingImports: any = [];

const imports = [...baseImports];
if (process.env.RUN_CRON === 'true') {
    console.log('********** RUNNING CRON **********');
    imports.push(...(productionImports as any));
} else {
    console.log('********** NOT RUNNING CRON **********');
    imports.push(...stagingImports);
}

@Module({
    imports,
    controllers: [AppController],
    providers: [
        AppService,
        ScreenerScraper,
        TrendsService,
        MailService,
        StripeService,
        UserService,
        FirebaseService,
        MixpanelService,
        EventsService,
        OneSignalService,
        FacebookPixelService,
        FirestoreService
    ]
})
export class AppModule {}
