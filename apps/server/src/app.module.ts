import { HttpException, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { SentryInterceptor, SentryModule } from '@ntegral/nestjs-sentry';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import {
    EventsService,
    EventsServiceModule,
    BreakOutService,
    BreakOutServiceModule,
    FirestoreService,
    FirestoreServiceModule,
    MixpanelServiceModule,
    TutorialsService,
    TutorialsServiceModule,
    UpdatesService,
    UpdatesServiceModule,
    config,
    config as configuration, OneSignalServiceModule, OneSignalService,
} from '@optionswatch/shared';
import { AuthGuard } from './controllers/auth/auth.guard';
import { MailController } from './controllers/mail/mail.controller';
import { MailControllerModule } from './controllers/mail/mail.module';
import { OptionsControllerModule } from './controllers/options/options.module';
import { PaymentController } from './controllers/payment/payment.controller';
import { PaymentControllerModule } from './controllers/payment/payment.module';
import { ScreenerController } from './controllers/screener/screener.controller';
import { ScreenerControllerModule } from './controllers/screener/screener.module';
import { StocksController } from './controllers/stocks/stocks.controller';
import { StocksControllerModule } from './controllers/stocks/stocks.module';
import { UserControllerModule } from './controllers/user/user.module';
import { WatchlistController } from './controllers/watchlist/watchlist.controller';
import { WatchlistControllerModule } from './controllers/watchlist/watchlist.module';
import { ScreenerService, ScreenerServiceModule } from '@optionswatch/shared';
import { StocksService, StocksServiceModule } from '@optionswatch/shared';
import { WatchlistService, WatchlistServiceModule } from '@optionswatch/shared';
import { SubscribeController } from './controllers/subscribe/subscribe.controller';
import { SubscribeService, SubscribeServiceModule } from '@optionswatch/shared';
import { IAPServiceModule, IAPService } from '@optionswatch/shared';
import { SubscribeControllerModule } from './controllers/subscribe/subscribe.module';
import { DrawingControllerModule } from './controllers/drawings/drawing.module';
import { DrawingsController } from './controllers/drawings/drawing.controller';
import { DrawingService, DrawingServiceModule } from '@optionswatch/shared';
import { TrendsControllerModule } from './controllers/trends/trends.module';
import { TrendsController } from './controllers/trends/trends.controller';
import { DatabaseModule } from '@optionswatch/shared';
import { SharedRedisModule } from '@optionswatch/shared';
import { TrendsService, TrendsServiceModule } from '@optionswatch/shared';
import { MailService, MailServiceModule } from '@optionswatch/shared';
import { StripeService, StripeServiceModule } from '@optionswatch/shared';
import { typeOrmModuleOptions } from './config/orm.config';
import { UserServiceModule, UserService } from '@optionswatch/shared';
import { TradesControllerModule } from './controllers/trades/trades.module';
import { TradesService, TradesServiceModule } from '@optionswatch/shared';
import { TradesController } from './controllers/trades/trades.controller';
import { FirebaseServiceModule, FirebaseService } from '@optionswatch/shared';
import { UpdatesControllerModule } from './controllers/updates/updates.module';
import { UpdatesController } from './controllers/updates/updates.controller';
import { RewardfulControllerModule } from './controllers/rewarful/rewarful.module';
import { RewardfulServiceModule, RewardfulService } from '@optionswatch/shared';
import { RewarfulController } from './controllers/rewarful/rewarful.controller';
import { TutorialsControllerModule } from './controllers/tutorials/tutorials.module';
import { TutorialsController } from './controllers/tutorials/tutorials.controller';
import { AnrokServiceModule, AnrokService } from '@optionswatch/shared';
import { FacebookPixelServiceModule, FacebookPixelService } from '@optionswatch/shared';
import { AnrokController } from './controllers/anrok/anrok.controller';
import { AnrokControllerModule } from './controllers/anrok/anrok.module';
import { MixpanelService } from '@optionswatch/shared';
import { EventsController } from './controllers/events/events.controller';
import { EventsControllerModule } from './controllers/events/events.module';
import { RewardfulApiServiceModule, RewardfulApiService } from '@optionswatch/shared';
import {FaceBookController} from "./controllers/facebook/facebook.controller";
import {FacebookControllerModule} from "./controllers/facebook/facebook.module";

const envConfig = config();
console.log(envConfig.nodeEnv);

const SENTRY_DEP = SentryModule.forRoot({
    dsn: 'https://741b5ff4d1c24cb59ee6d85a4cb2e77f@o4504914081153024.ingest.sentry.io/4505197706870784',
    environment: envConfig.nodeEnv,
    logLevels: ['error'],
    tracesSampleRate: 1.0,
    close: {
        enabled: true,
        // Time in milliseconds to forcefully quit the application
        timeout: 20000
    }
});
const BASE_DEPENDENCIES = [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
    DatabaseModule.forRoot(typeOrmModuleOptions),
    SharedRedisModule.forRoot(envConfig),
    // Service Module
    StocksServiceModule,
    ScreenerServiceModule,
    BreakOutServiceModule,
    MailServiceModule,
    StripeServiceModule,
    SubscribeServiceModule,
    UpdatesServiceModule,
    MailServiceModule,
    WatchlistServiceModule,
    DrawingServiceModule,
    AnrokServiceModule,
    TrendsServiceModule,
    FirebaseServiceModule,
    FirestoreServiceModule,
    UserServiceModule,
    RewardfulServiceModule,
    RewardfulApiServiceModule,
    TradesServiceModule,
    TutorialsServiceModule,
    MixpanelServiceModule,
    EventsServiceModule,
    IAPServiceModule,
    OneSignalServiceModule,
    FacebookPixelServiceModule,

    // Controller Module
    UserControllerModule,
    StocksControllerModule,
    OptionsControllerModule,
    ScreenerControllerModule,
    PaymentControllerModule,
    RewardfulControllerModule,
    SubscribeControllerModule,
    UpdatesControllerModule,
    MailControllerModule,
    WatchlistControllerModule,
    DrawingControllerModule,
    TrendsControllerModule,
    TradesControllerModule,
    TutorialsControllerModule,
    AnrokControllerModule,
    EventsControllerModule,
    FacebookControllerModule
];

const PROD_DEPENDENCIES = [SENTRY_DEP];
const IMPORT_DEPENDENCIES =
    envConfig.nodeEnv === 'development' ? [...BASE_DEPENDENCIES] : [...BASE_DEPENDENCIES, ...PROD_DEPENDENCIES];

@Module({
    imports: IMPORT_DEPENDENCIES,
    controllers: [
        AppController,
        StocksController,
        ScreenerController,
        SubscribeController,
        PaymentController,
        MailController,
        WatchlistController,
        DrawingsController,
        TrendsController,
        TradesController,
        UpdatesController,
        RewarfulController,
        TutorialsController,
        AnrokController,
        EventsController,
        FaceBookController
    ],
    providers: [
        AppService,
        FirebaseService,
        FirestoreService,
        ScreenerService,
        StocksService,
        MailService,
        UserService,
        BreakOutService,
        StripeService,
        RewardfulService,
        RewardfulApiService,
        AnrokService,
        SubscribeService,
        WatchlistService,
        DrawingService,
        TrendsService,
        TradesService,
        UpdatesService,
        TutorialsService,
        MixpanelService,
        EventsService,
        IAPService,
        OneSignalService,
        FacebookPixelService,

        { provide: APP_GUARD, useClass: AuthGuard },
        {
            provide: APP_INTERCEPTOR,
            useFactory: () =>
                new SentryInterceptor({
                    filters: [
                        {
                            type: HttpException,
                            filter: (exception: HttpException) => 500 > exception.getStatus() // Only report 500 errors
                        }
                    ]
                })
        }
    ]
})
export class AppModule {}
