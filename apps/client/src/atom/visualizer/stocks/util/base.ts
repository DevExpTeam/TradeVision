import { PriceLineType } from '@optionswatch/common';
import { ISeriesApi, LineWidth, Time } from 'lightweight-charts';
import _ from 'lodash';
import moment from 'moment';
import { TailwindColorRecord } from '../../../global/theme';

// export const convertTimeObjToString = (timeObj: LightweightTimeObj) => {
//     // return `${timeObj.year}-${timeObj.month.toString().padStart(2, '0')}-${timeObj.day.toString().padStart(2, '0')}`;
//     const date = new Date(timeObj.epoch * 1000);
//     return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date
//         .getDate()
//         .toString()
//         .padStart(2, '0')}`;
//     // return `${timeObj.year}-${timeObj.month.toString().padStart(2, '0')}-${timeObj.day.toString().padStart(2, '0')}`;
// };

// export const getHoveredPriceColor = (priceData?: PrevCurrentPrice) => {
//     if (!priceData) return undefined;
//     const { prev, current } = priceData;
//     if (!prev) return '#1EB668';
//     if (!current.close || !current.open) return undefined;
//     if (current.close < current.open) return '#FF2A2A';
//     return '#1EB668';
// };

// export const getLastBarNotUnreleaseEarning = (
//     data: Array<CandlestickData<Time> | WhitespaceData<Time>>
// ): CandlestickData<Time> => {
//     for (let i = data.length - 1; i >= 0; i--) {
//         const record = data[i] as CandlestickData<Time>;
//         const { low, high, open, close } = record;
//         if ([low, high, open, close].every((val) => !!val)) {
//             return record;
//         }
//     }
//     return data[data.length - 1] as CandlestickData<Time>;
// };

// const convertDateRangeToDays = (dateRange: StockChartDateRange) => {
//     switch (dateRange) {
//         case StockChartDateRange.ONE_MONTH:
//             return 30;
//         case StockChartDateRange.THREE_MONTHS:
//             return 90;
//         case StockChartDateRange.SIX_MONTHS:
//             return 180;
//         case StockChartDateRange.ONE_YEAR:
//             return 365;
//         case StockChartDateRange.TWO_YEARS:
//             return 730;
//         default:
//             return STOCK_CHART_INITIAL_DAYS;
//     }
// };

export const createStockChartPriceline = (
    series: ISeriesApi<'Candlestick'>,
    strike: number | undefined,
    type: PriceLineType,
    twColors: TailwindColorRecord
) => {
    if (_.isNil(strike)) return;
    let color = '';
    let lineStyle = 0;
    let lineWidth: LineWidth = 1;
    if (type === PriceLineType.BREAKEVEN) {
        color = twColors['--color-palette-gray-500'];
        lineStyle = 0;
    } else if (type === PriceLineType.CURRENT_PRICE) {
        color = twColors['--color-palette-blue-500'];
        lineStyle = 3;
        lineWidth = 1;
    } else if (type === PriceLineType.MAX) {
        color = '#FF0000';
        lineStyle = 4;
    } else if (type === PriceLineType.MIN) {
        color = '#00FF00';
        lineStyle = 4;
    } else {
        throw new Error('Invalid price line type');
    }

    // NOTICE: Commented as it was not used
    // let title = PriceLineType.BREAKEVEN as string;
    // if (type !== PriceLineType.BREAKEVEN) {
    // title = type;
    // }

    return series.createPriceLine({
        price: strike,
        color,
        lineWidth,
        lineStyle,
        lineVisible: true,
        axisLabelVisible: type !== PriceLineType.BREAKEVEN,
        axisLabelTextColor: '#FFFFFF'
    });
};

export const getDateBeforeEpoch = (baseDate: number, amount: number, unit: moment.unitOfTime.DurationConstructor) => {
    const date = moment(baseDate * 1000).subtract(amount, unit);

    return date.unix() as Time;
};

// export const getInitialFromTimeByInterval = (toTime: number, interval: StockChartInterval) => {
//     switch (interval) {
//         case StockChartInterval.ONE_MINUTE:
//             return getDateBeforeEpoch(toTime, 3, 'hour');
//         case StockChartInterval.FIVE_MINUTES:
//             return getDateBeforeEpoch(toTime, 1, 'day');
//         case StockChartInterval.FIFTEEN_MINUTES:
//             return getDateBeforeEpoch(toTime, 15, 'day');
//         case StockChartInterval.ONE_HOUR:
//             return getDateBeforeEpoch(toTime, 1, 'month');
//         case StockChartInterval.ONE_DAY:
//             return getDateBeforeEpoch(toTime, 3, 'month');
//         case StockChartInterval.ONE_WEEK:
//             return getDateBeforeEpoch(toTime, 1, 'year');
//         case StockChartInterval.ONE_MONTH:
//             return getDateBeforeEpoch(toTime, 3, 'year');
//         case StockChartInterval.ONE_YEAR:
//             return getDateBeforeEpoch(toTime, 30, 'year');
//         default:
//             return getDateBeforeEpoch(toTime, 3, 'month');
//     }
// };

export function debounceImmediate<T extends (...args: any[]) => void>(callback: T, wait: number): T {
    let isWaiting = false;

    return ((...args: Parameters<T>) => {
        if (isWaiting) return;

        callback(...args);
        isWaiting = true;

        setTimeout(() => {
            isWaiting = false;
        }, wait);
    }) as T;
}
