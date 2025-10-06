import { intervalAtom, stockChartApiAtom } from '@optionswatch/client/atom/visualizer';
import { selectedRangeAtom, stockBarDataWSQAtom } from '@optionswatch/client/atom/visualizer/stocks';
import { getDateBeforeEpoch } from '@optionswatch/client/atom/visualizer/stocks/util';
import { TWTooltip, TWTooltipContent, TWTooltipTrigger } from '@optionswatch/client/ui';
import { StockChartDateRange, StockChartInterval } from '@optionswatch/common';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { Time } from 'lightweight-charts';
import moment from 'moment';
import { useCallback } from 'react';

const RANGES: {
    range: StockChartDateRange;
    interval: StockChartInterval;
    tooltip: string;
    amount: number;
    unit: moment.unitOfTime.DurationConstructor;
}[] = [
    {
        range: StockChartDateRange.ONE_DAY,
        interval: StockChartInterval.FIVE_MINUTES,
        tooltip: '1 day in 5 minute intervals',
        amount: 1,
        unit: 'day'
    },
    {
        range: StockChartDateRange.ONE_WEEK,
        interval: StockChartInterval.ONE_HOUR,
        tooltip: '1 week in 1 hour intervals',
        amount: 1,
        unit: 'week'
    },
    {
        range: StockChartDateRange.ONE_MONTH,
        interval: StockChartInterval.ONE_DAY,
        tooltip: '1 month in 1 day intervals',
        amount: 1,
        unit: 'month'
    },
    {
        range: StockChartDateRange.THREE_MONTHS,
        interval: StockChartInterval.ONE_DAY,
        tooltip: '3 months in 1 day intervals',
        amount: 3,
        unit: 'months'
    },
    {
        range: StockChartDateRange.SIX_MONTHS,
        interval: StockChartInterval.ONE_DAY,
        tooltip: '6 months in 1 day intervals',
        amount: 6,
        unit: 'months'
    },
    {
        range: StockChartDateRange.ONE_YEAR,
        interval: StockChartInterval.ONE_DAY,
        tooltip: '1 year in 1 day intervals',
        amount: 1,
        unit: 'year'
    },
    {
        range: StockChartDateRange.TWO_YEARS,
        interval: StockChartInterval.ONE_DAY,
        tooltip: '2 years in 1 day intervals',
        amount: 2,
        unit: 'years'
    }
];

function DateRangeSelect() {
    const { data } = useAtomValue(stockBarDataWSQAtom);
    const [interval, setInterval] = useAtom(intervalAtom);
    const chartApi = useAtomValue(stockChartApiAtom);
    const setSelectedRange = useSetAtom(selectedRangeAtom);

    const onClickHandler = useCallback(
        (newInterval: StockChartInterval, amount: number, unit: moment.unitOfTime.DurationConstructor) => {
            if (chartApi && data) {
                const lastScaleTime = moment().unix() as Time;
                const fromScaleTime = getDateBeforeEpoch(lastScaleTime as number, amount, unit);

                if (interval == newInterval) {
                    // we don't need to wait till the new data has loaded, so set visible range immediately
                    chartApi.timeScale().setVisibleRange({ from: fromScaleTime, to: lastScaleTime });
                } else {
                    setInterval(newInterval);
                }

                setSelectedRange({ from: fromScaleTime, to: lastScaleTime });
            }
        },
        [data, chartApi, interval]
    );

    return (
        <div className="flex items-center gap-[6px] mr-auto">
            {RANGES.map(({ range, interval, tooltip, amount, unit }) => {
                return (
                    <TWTooltip key={range}>
                        <TWTooltipTrigger
                            className="text-white cursor-pointer py-2 px-1 border-b border-transparent text-xs"
                            onClick={() => onClickHandler(interval, amount, unit)}
                        >
                            {range}
                        </TWTooltipTrigger>
                        <TWTooltipContent>{tooltip}</TWTooltipContent>
                    </TWTooltip>
                );
            })}
        </div>
    );
}

export default DateRangeSelect;
