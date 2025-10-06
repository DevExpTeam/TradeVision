import { RedisService } from '@liaoliaots/nestjs-redis';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
    LogType,
    SATA_EMAIL_DATE_REDIS_KEY,
    TRENDSAI_PREDICTIONS_REDIS_KEY,
    TRENDS_AI_EXCLUSION_TICKERS,
    TRENDS_LAST_UPDATED_REDIS_KEY,
    TrendsAiSummary,
    TrendsAiVersion,
    TrendsAlertType,
    TrendsAlertTypeA0,
    TrendsAlertTypeV3,
    l
} from '@optionswatch/common';
import { ScreenerEntity, TrendsAiPredictions } from '@optionswatch/entities';
import { NYSEMarket, getDateStringXDaysAgo, getNowEpoch, redisGet, redisSet } from '@optionswatch/utils';
import Redis from 'ioredis';
import 'moment-timezone';
import { In, MoreThan, Not, Repository } from 'typeorm';
import { MailService } from '../mail';
import { ScreenerService } from '../screener';
import { down_data, up_data } from './test-data-trends-market-close';

@Injectable()
export class TrendsService {
    private readonly redis: Redis;
    constructor(
        private readonly redisService: RedisService,

        @InjectRepository(TrendsAiPredictions)
        private trendsAiPredictRespository: Repository<TrendsAiPredictions>,

        @InjectRepository(ScreenerEntity)
        private screenerRepository: Repository<ScreenerEntity>,

        private readonly mailService: MailService,

        private readonly screenerService: ScreenerService
    ) {
        this.redis = this.redisService.getClient();
    }

    async getLastUpdatedAt(trendsAiVersion: TrendsAiVersion) {
        const redisKey = `${trendsAiVersion}_${TRENDS_LAST_UPDATED_REDIS_KEY}`;
        const cachedData = await redisGet<{ last_update: number }>(this.redis, redisKey, true);
        if (cachedData) {
            return cachedData.last_update;
        }
        const { last_update } = await this.trendsAiPredictRespository
            .createQueryBuilder('table')
            .select('MAX("last_prediction_ts")', 'last_update')
            .where('table.version = :version', { version: trendsAiVersion })
            .getRawOne();
        await redisSet(this.redis, redisKey, { last_update }, { ex: 60, asJson: true });
        return last_update as number;
    }

    async sendTrendsEmail(args: {
        midDay: boolean;
        trendsAiVersion: TrendsAiVersion;
        isTest?: boolean;
        date?: string;
    }) {
        const { midDay, isTest, date, trendsAiVersion } = args;
        const nyseMarket = new NYSEMarket();
        if (!nyseMarket.isTradingDayToday()) {
            l(LogType.TRENDS_EMAIL, `Today is not a trading day !`);
            return;
        }

        const nyDateToday = date ?? getDateStringXDaysAgo(0);
        const redisKey = `${
            midDay ? SATA_EMAIL_DATE_REDIS_KEY + '_MID_DAY' : SATA_EMAIL_DATE_REDIS_KEY
        }_${trendsAiVersion}`;
        const lastSataRun = await redisGet<string>(this.redis, redisKey);
        if (lastSataRun && lastSataRun === nyDateToday) {
            l(LogType.TRENDS_EMAIL, `MID-DAY: ${midDay} - Trends Email Job already ran today !`);
            return;
        }
        try {
            const { up_data, down_data } = await this.getTrendsAiAlerts(nyDateToday, trendsAiVersion);
            const { rows: screenerBreakoutRows } = await this.screenerService.getBreakOutScreenerData(nyDateToday);
            const breakout_data = screenerBreakoutRows.map((x) => ({
                symbol: x.id,
                options_vol: x.optionsVolume,
                percent_change: x.percentChange,
                name: x.name,
                link: `https://www.tradevision.io/visualizer?ticker=${x.id}`
            }));

            l(
                LogType.TRENDS_EMAIL,
                `Started SATA Email Job - UP/DOWN LENGTH: ${up_data.length} / ${
                    down_data.length
                }  - FIRST: ${JSON.stringify(up_data[0])}`
            );

            if (!up_data.length && !down_data.length) {
                l(LogType.TRENDS_EMAIL, 'No data to send !');
                return;
            }

            let response = null;
            const title_prefix = midDay ? 'Mid-day' : 'Market Close';
            if (isTest) {
                l(LogType.TRENDS_EMAIL, `TEST MODE - Only sending to test users ...`);
                const toEmailArray = ['jeffrey.tang09@gmail.com'];
                response = await this.mailService.sendTrendsEmail({
                    date: nyDateToday,
                    toEmailArray,
                    data: { up_data, down_data, breakout_data, version: trendsAiVersion, title_prefix }
                });
            } else {
                l(LogType.TRENDS_EMAIL, `Sending SATA Email to users...`);
                const [totalUsers, errorList] = await this.mailService.sendTrendsEmailToUsers({
                    date: nyDateToday,
                    data: { up_data, down_data, breakout_data, version: trendsAiVersion, title_prefix }
                });
                l(LogType.TRENDS_EMAIL, `Sent email to ${totalUsers} users . # Errors: ${errorList.length}`);
            }

            l(LogType.TRENDS_EMAIL, `SENDGRID RESPONSE: ${JSON.stringify(response)}`);
            await redisSet(this.redis, redisKey, nyDateToday);
            l(LogType.TRENDS_EMAIL, `SUCCESS TIMESTAMP: ${Date.now}`);
        } catch (e) {
            l(LogType.TRENDS_EMAIL, `ERROR: ${e}`);
            throw e;
        }
    }

    async sendTrendsTestEmail(args: {
        midDay: boolean;
        trendsAiVersion: TrendsAiVersion;
        isTest?: boolean;
        date?: string;
    }) {
        const { midDay, date } = args;

        const nyDateToday = date ?? getDateStringXDaysAgo(0);

        try {
            const response = await this.mailService.sendTrendsEmail({
                date: nyDateToday,
                toEmailArray: ['yarbond2401@gmail.com', 'yariks2401@gmail.com'],
                // @ts-ignore
                data: { up_data, down_data },
                midDay
            });
            l(LogType.TRENDS_EMAIL, `SENDGRID TEST RESPONSE: ${JSON.stringify(response)}`);
            l(LogType.TRENDS_EMAIL, `SUCCESS TEST TIMESTAMP: ${Date.now}`);
        } catch (e) {
            l(LogType.TRENDS_EMAIL, `ERROR TEST: ${e}`);
            throw e;
        }
    }

    async getTrendsAiAlerts(date: string, trendsAiVersion: TrendsAiVersion) {
        const allPredictions = await this.trendsAiPredictRespository.find({
            where: {
                last_prediction_date: date,
                version: trendsAiVersion,
                symbol: Not(In(TRENDS_AI_EXCLUSION_TICKERS[trendsAiVersion] ?? [])),
                last_prediction: Not(0)
            }
        });
        const m: { [key: string]: number } = {};
        const symbolsLastPredictionMap = allPredictions.reduce((acc, x) => {
            acc[x.symbol] = x.last_prediction;
            return acc;
        }, m);
        const screenerArr = await this.screenerRepository.find({
            where: {
                symbol: In(Object.keys(symbolsLastPredictionMap)),
                last_updated_date_epoch: MoreThan(getNowEpoch(-10 * 3600, true))
            }
        });
        const data = screenerArr.map((x) => ({
            ...x,
            last_prediction: symbolsLastPredictionMap[x.symbol]
        }));
        const upLabel = trendsAiVersion === TrendsAiVersion.V3 ? TrendsAlertTypeV3.BULL : TrendsAlertTypeA0.BUY;
        const downLabel = trendsAiVersion === TrendsAiVersion.V3 ? TrendsAlertTypeV3.BEAR : TrendsAlertTypeA0.EXIT;
        const sortFunc = (
            first: Partial<{ percent_change?: number; options_volume?: number }>,
            second: Partial<{ percent_change?: number; options_volume?: number }>,
            trendsAiVersion: TrendsAiVersion
        ) => {
            if (trendsAiVersion === TrendsAiVersion.V3) {
                return Math.abs(second.percent_change) > Math.abs(first.percent_change) ? 1 : -1;
            }
            return Math.abs(second.options_volume) > Math.abs(first.options_volume) ? 1 : -1;
        };
        const down_data = data
            .filter(
                (x) =>
                    x.last_prediction === downLabel &&
                    (trendsAiVersion === TrendsAiVersion.V3 ? x.percent_change < 0 : true)
            )
            .sort((first, second) => sortFunc(first, second, trendsAiVersion))
            .map((x) => ({
                symbol: x.symbol,
                alert_type: x.last_prediction,
                options_vol: x.options_volume,
                percent_change: x.percent_change,
                name: x.name,
                link: `https://www.tradevision.io/visualizer?ticker=${x.symbol}`
            }))
            .slice(0, 10);

        const up_data = data
            .filter(
                (x) =>
                    x.last_prediction === upLabel &&
                    (trendsAiVersion === TrendsAiVersion.V3 ? x.percent_change > 0 : true)
            )
            .sort((first, second) => sortFunc(first, second, trendsAiVersion))
            .map((x) => ({
                symbol: x.symbol,
                alert_type: x.last_prediction,
                options_vol: x.options_volume,
                percent_change: x.percent_change,
                name: x.name,
                link: `https://www.tradevision.io/visualizer?ticker=${x.symbol}`
            }))
            .slice(0, 10);
        return { up_data, down_data };
    }

    async getTrendsAiPredictionSummary(symbol: string, trendsAiVersion: TrendsAiVersion): Promise<TrendsAiSummary> {
        const record = await this.trendsAiPredictRespository.findOne({ where: { symbol, version: trendsAiVersion } });
        if (!record) return undefined;
        return {
            last_prediction: record.last_prediction as TrendsAlertType,
            last_prediction_ts: record.updatedAt,
            metadata: record.metadata
        };
    }

    async getAllTrendsPredictions(symbol: string, trendsAiVersion: TrendsAiVersion) {
        const redisKey = TRENDSAI_PREDICTIONS_REDIS_KEY(symbol, trendsAiVersion);
        const cachedData = await redisGet(this.redis, redisKey, true);
        if (cachedData) return cachedData;

        const exclusionList = TRENDS_AI_EXCLUSION_TICKERS[trendsAiVersion] ?? [];
        if (exclusionList?.includes(symbol)) return { data: undefined };
        const record = await this.trendsAiPredictRespository.findOne({ where: { symbol, version: trendsAiVersion } });
        if (!record?.all_predictions) return { data: undefined };
        const m: { [key: string]: number } = {};
        const datePrediction = record.all_predictions.reduce((acc, record) => {
            acc[record.d] = record.s;
            return acc;
        }, m);
        const payload = { data: datePrediction, metadata: record.metadata };
        await redisSet(this.redis, redisKey, payload, { ex: 10 * 60, asJson: true });
        return payload;
    }
}
