import { Module } from '@nestjs/common';
import {
    MailServiceModule,
    OptionsServiceModule,
    ScreenerServiceModule,
    StockSplitsServiceModule,
    StripeServiceModule,
    TrendsServiceModule,
    UserServiceModule,
    EventsServiceModule,
    FirestoreServiceModule,
    FirestoreService,
    StocksServiceModule
} from '@optionswatch/shared';
import { ScreenerScraper } from '../screener-scraper/screener-scraper.cron';
import { StripeCronJob } from './stripe.cron';
import { TaxInfoCronJob } from './taxinfo.cron';
import { TradeCronJob } from './trades.cron';
import { TrendsCronJob } from './trends.cron';
import { KillIdleConnectionsCron } from './removeIDLEConnevtions';

@Module({
    imports: [
        MailServiceModule,
        TrendsServiceModule,
        OptionsServiceModule,
        UserServiceModule,
        StripeServiceModule,
        ScreenerServiceModule,
        EventsServiceModule,
        StockSplitsServiceModule,
        StocksServiceModule,
        FirestoreServiceModule
    ],
    providers: [
        StripeCronJob,
        ScreenerScraper,
        TrendsCronJob,
        TaxInfoCronJob,
        TradeCronJob,
        FirestoreService,
        KillIdleConnectionsCron
    ]
    // providers: [OptionsCronJob]
})
export class CronModule {}
