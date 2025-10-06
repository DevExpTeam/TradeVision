import { StockChartInterval, StockEventForChart } from '@optionswatch/common';
import { getEpochFromDateString, getNowEpoch, getNYTimezoneAbbreviation, unixS } from '@optionswatch/utils';
import { UTCTimestamp, WhitespaceData } from 'lightweight-charts';
import moment from 'moment';
import { EarningsEntity } from '../../../../../../../libs/entities/src';
import { StockChartRecordNew } from '../data';

export const getPlaceHolderStockData = (
    stocks: Array<StockChartRecordNew>,
    events: Array<EarningsEntity>,
    interval: StockChartInterval
) => {
    const data: WhitespaceData<UTCTimestamp>[] = stocks.map((bar) => ({ time: bar.time }));

    // TODO: remove this when we handle events for all intervals. Currently, we only handle events for daily interval
    if (interval !== StockChartInterval.ONE_DAY) {
        return data;
    }

    const [latestEvent, latestBar] = [events.at(-1), stocks.at(-1)];
    if (!latestEvent || !latestBar) return data;

    const [latestEventTime, latestBarTime] = [moment(latestEvent.date), moment.unix(latestBar.time).utc()];
    if (!latestEventTime || !latestBarTime) return data;

    if (latestEventTime.isSameOrBefore(latestBarTime)) return data;

    while (latestBarTime.add(1, 'days').diff(latestEventTime, 'days') < 2) {
        data.push({ time: latestBarTime.unix() as UTCTimestamp });
    }

    return data;
};

// export const stockDataEpochToNYTimezone = (stockData: Array<StockChartRecord>, interval: StockChartInterval) => {
//     return stockData.map((item) => ({
//         ...item,
//         time: {
//             ...item.time,
//             epoch: getNyZonedEpoch(item.time.epoch, interval)
//         }
//     }));
// };

export const unixOffsetToNYC = (timestamp: number) => moment.unix(timestamp).tz('America/New_York').utcOffset() * 60;

// NOTE: we are showing the data in NY time zone
export const getNyZonedEpoch = (epoch: number, interval: StockChartInterval) => {
    if (isDailyInterval(interval)) {
        return Math.floor(epoch / 86400) * 86400;
    } else {
        return epoch + unixOffsetToNYC(epoch);
    }
};

export const getUTCFromNYZonedEpoch = (epoch: number, interval: StockChartInterval) => {
    if (isDailyInterval(interval)) {
        return epoch;
    } else {
        return epoch - unixOffsetToNYC(epoch);
    }
};

export function isDailyInterval(interval: StockChartInterval) {
    switch (interval) {
        case StockChartInterval.ONE_MINUTE:
        case StockChartInterval.FIVE_MINUTES:
        case StockChartInterval.FIFTEEN_MINUTES:
        case StockChartInterval.ONE_HOUR:
            return false;
        default:
            return true;
    }
}

// export const getPriceSeriesData = (dailyStockData: Array<StockChartRecord>, interval: StockChartInterval) => {
//     return dailyStockData.map((record) => {
//         return {
//             time: record.time.epoch as Time,
//             open: record.open,
//             high: record.high,
//             low: record.low,
//             close: record.close,
//             customValues: { score: record.score }
//         } as CandlestickData<Time>;
//     });
// };

// export const getDailyStockDataMap = (dailyStockData: Array<StockChartRecord>, interval: StockChartInterval) => {
//     const dateToPriceMap: DateToPrevCurrentPriceMap = {};
//     dailyStockData.forEach((record, i) => {
//         const previousRecord = i > 0 ? dailyStockData[i - 1] : undefined;
//         dateToPriceMap[record.time.epoch as number] = {
//             current: record,
//             prev: previousRecord
//         };
//     });
//     return dateToPriceMap;
// };

// export const computeEventCoord = (
//     rawStockEvents: Array<StocksEarningsEvent>,
//     dateToPriceMap: DateToPrevCurrentPriceMap,
//     chartApi: IChartApi
// ) => {
//     const processedEvents: Array<StocksChartEvent> = [];
//     const timeScale = chartApi.timeScale();
//     const isLeftScaleVisible = chartApi.priceScale('left')?.options?.()?.visible;
//     rawStockEvents.forEach(
//         ({
//             start_date,
//             period_name,
//             before_after_market,
//             eps_actual,
//             eps_estimate,
//             eps_difference,
//             surprise_percent,
//             currency
//         }) => {
//             const { year, month, day } = parseDateString(start_date);
//             let x = timeScale.timeToCoordinate({ year, month, day });

//             if (x !== null && x >= 0) {
//                 if (isLeftScaleVisible) {
//                     x = (x + (chartApi.priceScale('left')?.width?.() * window.devicePixelRatio || 0)) as Coordinate;
//                 }

//                 const priceData = start_date ? dateToPriceMap[start_date] : undefined;
//                 const earningsReleased = getEpochFromDateString(start_date) < getNowEpoch();
//                 const price =
//                     priceData && !!priceData.current.close ? roundTo(priceData.current.close, 2).toFixed(2) : '-';

//                 processedEvents.push({
//                     x,
//                     dateString: start_date,
//                     earningsReleased,
//                     price,
//                     metadata: {
//                         name: period_name,
//                         hour: before_after_market,
//                         epsActual: eps_actual,
//                         epsEstimate: eps_estimate,
//                         epsDifference: eps_difference,
//                         surprisePercent: surprise_percent,
//                         currency
//                     }
//                 });
//             }
//         }
//     );
//     return processedEvents;
// };

export const computeStockEventsForChart = (rawStockEvents: Array<EarningsEntity>): Array<StockEventForChart> =>
    rawStockEvents.map((event) => {
        const { date, time, eps, eps_est, eps_surprise, eps_surprise_percent, currency, period_year, period } = event;

        return {
            dateString: date,
            dateParsed: unixS(date),
            time,
            timezone: getNYTimezoneAbbreviation(date),
            earningsReleased: getEpochFromDateString(date) < getNowEpoch(),
            metadata: {
                name: `${period_year} ${period}`,
                hour: 'AfterMarket',
                epsActual: Number(eps) || undefined,
                epsEstimate: Number(eps_est) || undefined,
                epsDifference: Number(eps_surprise) || undefined,
                surprisePercent: Number(eps_surprise_percent) || undefined,
                currency
            }
        };
    });

// export const checkScrollDirectionIsUp = (event: any) => {
//     if (event?.wheelDelta) return event.wheelDelta > 0;
//     return event.deltaY < 0;
// };

export const roundValue = (value: number) => {
    return Math.round((value + Number.EPSILON) * 100) / 100;
};
