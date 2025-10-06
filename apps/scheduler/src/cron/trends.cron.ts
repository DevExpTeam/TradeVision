import { RedisService } from '@liaoliaots/nestjs-redis';
import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { l, LogType, TRENDS_AI_AVAILABLE_VERSIONS, TrendsAiVersion, TrendsAlertTypeA0 } from '@optionswatch/common';
import { config, ScreenerService, TrendsService } from '@optionswatch/shared';
import { getNowEpoch, sleep } from '@optionswatch/utils';
import sgClient from '@sendgrid/client';
import Redis from 'ioredis';

const envConfig = config();
@Injectable()
export class TrendsCronJob {
    private readonly redis: Redis;
    constructor(
        private readonly redisService: RedisService,
        private readonly trendsService: TrendsService,
        private readonly screenerService: ScreenerService
    ) {
        sgClient.setApiKey(envConfig.sendGridApiKey);
        this.redis = this.redisService.getClient();
    }

    async trendsEmailCronMain(args: { midDay: boolean; isTest?: boolean }) {
        const { midDay, isTest } = args;

        let numTries = 0;
        while (numTries < 30) {
            for (const trendsAiVersion of TRENDS_AI_AVAILABLE_VERSIONS) {
                try {
                    l(LogType.TRENDS_ALERT, 'RUNNING TRENDS EMAIL CRON');
                    const lastUpdatedAt = await this.trendsService.getLastUpdatedAt(trendsAiVersion);
                    l(LogType.TRENDS_ALERT, `LAST UPDATED AT: ${lastUpdatedAt}`);
                    const minutesSince = (getNowEpoch() - lastUpdatedAt) / 60;
                    if (minutesSince < 120) {
                        await this.trendsService.sendTrendsEmail({ midDay, trendsAiVersion: trendsAiVersion, isTest });
                        break;
                    }
                    throw Error('RUN MORE THAN 120 MINUTES AGO');
                } catch (err) {
                    l(LogType.TRENDS_ALERT, `[ATTEMPT {${numTries}}] TRENDS CRON ERROR: ${err}`);
                    numTries++;
                    await sleep(60 * 1000);
                }
            }
        }
    }

    async trendsEmailTestCronMain(args: { midDay: boolean; isTest?: boolean }) {
        const { midDay, isTest } = args;

        try {
            l(LogType.TRENDS_ALERT, `Test Mail Close Market Successfully run`);
            await this.trendsService.sendTrendsTestEmail({ midDay, trendsAiVersion: TrendsAiVersion.V3, isTest });
            l(LogType.TRENDS_ALERT, `Test Mail Close Market Successfully sent`);
        } catch (err: any) {
            l(LogType.TRENDS_ALERT, `Test Mail Close Market Error`);
        }
    }

    @Cron('5 * * * * *')
    async cacheTrendsAiResults() {
        l(LogType.TRENDS_RESULTS, 'CACHE TRENDS AI RESULTS');
        const holdPromise = this.screenerService.getTrendsAiPredictions({
            trendsAiVersion: TrendsAiVersion.A0,
            alertTypeList: [TrendsAlertTypeA0.BUY_MINUS],
            filterForPerformance: true
        });
        const buyPromise = this.screenerService.getTrendsAiPredictions({
            trendsAiVersion: TrendsAiVersion.A0,
            alertTypeList: [TrendsAlertTypeA0.BUY],
            filterForPerformance: true
        });
        const exitPromise = this.screenerService.getTrendsAiPredictions({
            trendsAiVersion: TrendsAiVersion.A0,
            alertTypeList: [TrendsAlertTypeA0.EXIT],
            filterForPerformance: true
        });
        await Promise.all([holdPromise, buyPromise, exitPromise]);
    }

    @Cron('37 11 * * 1-5', { timeZone: 'America/New_York' })
    async runMidDayTrendsAlert() {
        await this.trendsEmailCronMain({ midDay: true });
    }

    @Cron('37 16 * * 1-5', { timeZone: 'America/New_York' })
    async runMarketCloseTrendsAlert() {
        await this.trendsEmailCronMain({ midDay: false });
    }
}
