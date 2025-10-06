import { StockChartDateRange, TrendsAlertTypeA0 } from '@optionswatch/common';
import { ReactNode } from 'react';
import { ReactComponent as TriangleGreenIcon } from '../../../../public/images/triangle-green.svg';
import { ReactComponent as TriangleRedIcon } from '../../../../public/images/triangle-red.svg';
import { ReactComponent as UptrendIcon } from '../../../../public/images/uptrend.svg';
import { getDateBeforeEpoch } from '@optionswatch/client/atom/visualizer/stocks/util';
import moment from 'moment';
import { Time } from 'lightweight-charts';
import { Circle } from 'lucide-react';

export const trendLineMapper: {
    [key in TrendsAlertTypeA0 | 'N/A']?: {
        title: string;
        color: string;
        signalVariant: 'positive' | 'neutral' | 'negative' | 'breakout';
        Icon?: ReactNode;
    };
} = {
    [TrendsAlertTypeA0.BUY]: {
        title: 'Bullish',
        color: '#1EB668',
        signalVariant: 'positive',
        Icon: <TriangleGreenIcon />
    },
    [TrendsAlertTypeA0.BUY_MINUS]: {
        title: 'Hold',
        color: '#1EB66899',
        signalVariant: 'positive',
        Icon: <Circle className="stroke-none fill-positive/60 w-5 h-5" />
    },
    [TrendsAlertTypeA0.NEUTRAL]: { title: 'Neutral', color: '#6C6E78', signalVariant: 'neutral' },
    [TrendsAlertTypeA0.EXIT_MINUS]: { title: 'Neutral', color: '#6C6E78', signalVariant: 'neutral' },
    [TrendsAlertTypeA0.EXIT]: {
        title: 'Bearish',
        color: '#FF2A2A',
        signalVariant: 'negative',
        Icon: <TriangleRedIcon />
    },
    'N/A': { title: 'N/A', color: '#6C6E78', signalVariant: 'neutral' },
    [TrendsAlertTypeA0.BREAKOUT]: {
        title: 'Breakout',
        color: '#5470ff',
        signalVariant: 'breakout',
        Icon: (
            <div className="flex items-center [&_path]:stroke-[#5470ff]">
                <UptrendIcon />
            </div>
        )
    }
};

export const ranges: Array<{
    range: StockChartDateRange | 'ALL';
    amount?: number;
    unit?: moment.unitOfTime.DurationConstructor;
}> = [
    {
        range: StockChartDateRange.ONE_WEEK,
        amount: 1,
        unit: 'week'
    },
    {
        range: StockChartDateRange.ONE_MONTH,
        amount: 1,
        unit: 'month'
    },
    {
        range: StockChartDateRange.THREE_MONTHS,
        amount: 3,
        unit: 'months'
    },
    {
        range: StockChartDateRange.SIX_MONTHS,
        amount: 6,
        unit: 'months'
    },
    {
        range: StockChartDateRange.ONE_YEAR,
        amount: 1,
        unit: 'year'
    },
    {
        range: StockChartDateRange.TWO_YEARS,
        amount: 2,
        unit: 'years'
    },
    {
        range: 'ALL'
    }
];

export const getMonthRangeValue = () => {
    const lastScaleTime = moment().unix() as Time;
    const fromScaleTime = getDateBeforeEpoch(lastScaleTime as number, 1, 'month');

    return { from: fromScaleTime, to: lastScaleTime };
};
