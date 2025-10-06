import { RedisService } from '@liaoliaots/nestjs-redis';
import { Injectable } from '@nestjs/common';
import 'firebase/compat/auth';
import 'firebase/compat/storage';
import Redis from 'ioredis';
import {
    BREAKOUT_BY_DAY_REDIS_KEY,
    BreakOutByDayRecord,
    BreakOutRecord,
    LatestDateRecord,
    MOST_RECENT_BREAKOUT_DATE_REDIS_KEY
} from '@optionswatch/common';
import { redisGet, redisSet } from '@optionswatch/utils';
import { FirestoreService } from '../firestore';

const BREAKOUTS_FIREBASE_COLLECTION = 'breakouts';
const BREAKOUTS_BY_DAY_FIREBASE_COLLECTION = 'breakouts_by_day';
const LATEST_DATE_KEY = 'LATEST_DATE';

@Injectable()
export class BreakOutService {
    private readonly redis: Redis;

    constructor(private readonly firestoreService: FirestoreService, private readonly redisService: RedisService) {
        this.redis = this.redisService.getClient();
    }

    async getMostRecentBreakoutDate() {
        const cachedData = await redisGet<LatestDateRecord>(this.redis, MOST_RECENT_BREAKOUT_DATE_REDIS_KEY);
        if (cachedData) return cachedData.date;
        const record = await this.firestoreService.readOne<LatestDateRecord>(
            BREAKOUTS_BY_DAY_FIREBASE_COLLECTION,
            LATEST_DATE_KEY
        );
        await redisSet(this.redis, MOST_RECENT_BREAKOUT_DATE_REDIS_KEY, record, { ex: 5 * 60 });
        return record?.date;
    }

    async getMostRecentBreakouts(date?: string) {
        let selectedDate = date;
        if (!selectedDate) {
            selectedDate = await this.getMostRecentBreakoutDate();
        }
        const redisKey = BREAKOUT_BY_DAY_REDIS_KEY(selectedDate);
        const cachedData = await redisGet<BreakOutByDayRecord>(this.redis, redisKey);
        if (cachedData) return cachedData;
        const record = await this.firestoreService.readOne<BreakOutByDayRecord>(
            BREAKOUTS_BY_DAY_FIREBASE_COLLECTION,
            selectedDate
        );
        if (record) {
            await redisSet(this.redis, redisKey, record, { ex: 10 * 60 });
            return record;
        }
        return null;
    }

    async getRecentBreakOutDates() {
        const recordArr = await this.firestoreService.db
            .collection(BREAKOUTS_BY_DAY_FIREBASE_COLLECTION)
            .orderBy('date', 'desc')
            .limit(5)
            .get();
        const data = recordArr.docs.map((doc) => doc.data());
        const result = [];
        for (const item of data) {
            if (item?.symbols) {
                const breakoutLength = item?.symbols.length;
                result.push({ date: item.date, breakoutLength });
            }
        }
        return result;
    }

    async getBreakOutsBySymbol(symbol: string) {
        const record = await this.firestoreService.readOne<BreakOutRecord>(BREAKOUTS_FIREBASE_COLLECTION, symbol);
        return record;
    }
}
