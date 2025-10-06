import { Environment, IPagination, StockChartInterval } from '@optionswatch/common';
import Redis from 'ioredis';

export const catchError = (fn: () => any, logError?: boolean) => {
    try {
        fn();
    } catch (e) {
        if (logError) {
            console.log(e);
        }
    }
};

export const getEnvironmentFrontEnd = (): Environment => {
    switch (process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT) {
        case 'sandbox':
            return Environment.SANDBOX;

        case 'production':
            return Environment.PRODUCTION;

        default:
            return Environment.LOCAL;
    }
};

export const getFrontEndHost = (environment: string): string => {
    switch (environment) {
        case Environment.SANDBOX:
            return 'https://optionswatch-next-sandbox.herokuapp.com';

        case Environment.PRODUCTION:
            return 'https://www.tradevision.io';

        default:
            return 'http://localhost:3000';
    }
};

export async function redisGet<T>(redis: Redis, redisKey: string, asJson = true) {
    const resString = await redis.get(redisKey);
    if (resString) {
        if (!asJson) return resString as unknown as T;
        try {
            return JSON.parse(resString) as T;
        } catch (e) {
            return resString as unknown as T;
        }
    }
}

export async function redisSet(redis: Redis, redisKey: string, data: any, config?: { ex?: number; asJson?: boolean }) {
    const finalData = config?.asJson ?? true ? JSON.stringify(data) : data;
    if (config?.ex) {
        await redis.set(redisKey, finalData, 'EX', config.ex);
    } else {
        await redis.set(redisKey, finalData);
    }
}

export async function redisBulkSet(
    redis: Redis,
    items: { key: string; data: any }[],
    config?: { ex?: number; asJson?: boolean }
) {
    const pipeline = redis.pipeline();

    items.forEach(({ key, data }) => {
        const finalData = config?.asJson ?? true ? JSON.stringify(data) : data;
        if (config?.ex) {
            pipeline.set(key, finalData, 'EX', config.ex);
        } else {
            pipeline.set(key, finalData);
        }
    });

    await pipeline.exec();
}

export function calculateSkip(pagination: IPagination) {
    return pagination.page * pagination.pageSize;
}

const cacheExpirationSecondsMap: { [key in StockChartInterval]: number } = {
    [StockChartInterval.ONE_MINUTE]: 5,
    [StockChartInterval.FIVE_MINUTES]: 10,
    [StockChartInterval.FIFTEEN_MINUTES]: 10,
    [StockChartInterval.ONE_HOUR]: 20,
    [StockChartInterval.ONE_DAY]: 20,
    [StockChartInterval.ONE_WEEK]: 60 * 60 * 24,
    [StockChartInterval.ONE_MONTH]: 60 * 60 * 24,
    [StockChartInterval.THREE_MONTH]: 60 * 60 * 24,
    [StockChartInterval.SIX_MONTH]: 60 * 60 * 24,
    [StockChartInterval.ONE_YEAR]: 60 * 60 * 24
};

export const getCacheExpirationByInterval = (interval?: string) => {
    return cacheExpirationSecondsMap[interval ?? ''] ?? 60 * 60 * 2;
};
