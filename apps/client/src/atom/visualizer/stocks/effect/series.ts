import { PriceLineType, StockChartInterval } from '@optionswatch/common';
import { catchError } from '@optionswatch/utils';
import { atomEffect, withAtomEffect } from 'jotai-effect';
import {
    CandlestickData,
    CandlestickSeries,
    HistogramSeries,
    IPriceLine,
    ISeriesApi,
    LineSeries,
    LogicalRange,
    UTCTimestamp
} from 'lightweight-charts';
import { DividendsPrimitive } from '../../../../plugins/ChartDividendsPlugin';
import { EarningsPrimitive } from '../../../../plugins/ChartEarningsPlugin';
import { breakEvenPointsAtom } from '../../options';

import { marketOpenAtom } from '@optionswatch/client/atom/global';
import { VisiblePriceRangeResult, VisiblePriceRangeUtil } from '@optionswatch/client/plugins/visible-price-range-util';
import { atom } from 'jotai';
import {
    VisualizerViewType,
    autoScaleAtom,
    dividendsPrimitiveAtom,
    earningsPrimitiveAtom,
    intervalAtom,
    rawStockDividendsEventsQAtom,
    rawStockEventsQAtom,
    realtimePriceAtom,
    stockChartApiAtom,
    visualizerViewTypeAtom
} from '../../shared';
import {
    selectedRangeAtom,
    stockChartSelectedDividendsEventAtom,
    stockChartSelectedEventAtom,
    visiblePriceRangeAtom
} from '../chart';
import {
    latestStockCandleWSAtom,
    mergedStockBarDataWSQAtom,
    missingStockBarDataWSQAtom,
    stockBarDataWSQAtom
} from '../data';
import { indicatorAtoms } from '../indicator';
import {
    computeStockEventsForChart,
    createStockChartPriceline,
    getPlaceHolderStockData,
    isDailyInterval,
    priceSeriesConfig,
    roundValue,
    volumeSeriesConfig
} from '../util';
import { tailwindColorsAtom } from '../../../global/theme';

export const priceSeriesAtom = withAtomEffect(atom<ISeriesApi<'Candlestick'> | null>(null), (get, set) => {
    const chartApi = get(stockChartApiAtom);
    if (!chartApi) {
        set(priceSeriesAtom, null);
        return;
    }
    const oldSeries = get(priceSeriesAtom);

    const { data } = get(mergedStockBarDataWSQAtom);
    if (!data) {
        chartApi.clearCrosshairPosition();
        return;
    }
    let logicalRange: LogicalRange | null = null;

    // i'd prefer to have this in a cleanup function, but we don't want the candles to disappear before the next ones load
    if (oldSeries) {
        const oldFirstBar = oldSeries.data()?.at(0) as CandlestickData<UTCTimestamp>;

        if (
            oldFirstBar.open == data[0].open &&
            oldFirstBar.high == data[0].high &&
            oldFirstBar.low == data[0].low &&
            oldFirstBar.close == data[0].close
        ) {
            // this is a refresh; we need to keep the visible range the same
            logicalRange = chartApi.timeScale().getVisibleLogicalRange();
        }

        // has to be try catch, incase the chartApi has been destroyed
        try {
            chartApi.removeSeries(oldSeries);
        } catch {}
    }

    const twColors = get(tailwindColorsAtom);
    const series = chartApi.addSeries(CandlestickSeries, priceSeriesConfig({ twColors }));
    // we turn autoscale on so we set the initial price range, and then set it back to its original value
    const autoScale = get.peek(autoScaleAtom);
    series.priceScale().applyOptions({ autoScale: true });
    series.setData(data);
    // reset on the next animation frame so the data is set with the correct scaling
    window.requestAnimationFrame(() => {
        // this can throw 'Value is null' if the chart is destroyed and recreated
        try {
            series.priceScale().applyOptions({ autoScale });
        } catch {}
    });

    const selectedRange = get.peek(selectedRangeAtom);
    if (logicalRange) {
        chartApi.timeScale().setVisibleLogicalRange(logicalRange);
    } else if (selectedRange) {
        // selected range has not been unlatched, so use that instead
        chartApi.timeScale().setVisibleRange(selectedRange);
    }

    set(priceSeriesAtom, series);

    return () => {
        set(visiblePriceRangeAtom, undefined);
    };
});

export const volumeSeriesAtom = withAtomEffect(atom<ISeriesApi<'Histogram'> | null>(null), (get, set) => {
    const chart = get(stockChartApiAtom);
    if (!chart) {
        set(volumeSeriesAtom, null);
        return;
    }

    const oldSeries = get(volumeSeriesAtom);

    const { data } = get(mergedStockBarDataWSQAtom);

    if (!data) return;

    if (oldSeries) {
        // has to be try catch, incase the chartApi has been destroyed
        try {
            chart.removeSeries(oldSeries);
        } catch {}
    }

    if (!data[0] || !('volume' in data[0])) return;

    const volumeSeries = chart.addSeries(HistogramSeries, volumeSeriesConfig);
    volumeSeries.setData;
    volumeSeries.priceScale().applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } });

    const twColors = get(tailwindColorsAtom);

    // volumeSeries.setData([]);
    volumeSeries.setData(
        data.map((bar) => ({
            time: bar.time,
            value: bar.volume,
            color:
                (bar.close ?? 0) > (bar.open ?? 0)
                    ? twColors['--color-palette-green-400'] + '4D'
                    : twColors['--color-palette-red-400'] + '4D'
        }))
    );

    set(volumeSeriesAtom, volumeSeries);
});

/**
 *  Updates candle, volume and indicator series as new bars are fetched.
 */
export const seriesIncrementalUpdaterEAtom = atomEffect((get, set) => {
    const marketOpen = get(marketOpenAtom);
    const interval = get(intervalAtom);
    // we don't want this to run on large timeframes during PM/AH
    if (isDailyInterval(interval) && !marketOpen) return;

    const series = get(priceSeriesAtom);
    const data = get(latestStockCandleWSAtom);

    const { data: stockData } = get(mergedStockBarDataWSQAtom);
    const { isPending } = get(missingStockBarDataWSQAtom);

    if (!series || !stockData || series.data().length === 0 || !data) return;

    // we need to wait for the 'missing data' query to be appended first.
    if (isPending) return;
    // if (data.time - (series.data().at(-1)!.time as UTCTimestamp) > StockChartIntervalSecs[interval]) {
    // return;
    // }

    const lastCandle = series.data().at(-1)!;

    series.update(data, data.time < (lastCandle.time as UTCTimestamp));

    const twColors = get(tailwindColorsAtom);

    if (data.time >= (lastCandle.time as UTCTimestamp)) {
        const isSameTime = data.time === lastCandle.time;
        for (const indicatorAtom of Object.values(indicatorAtoms)) {
            const indicator = get(indicatorAtom);
            if (isSameTime) indicator.moment(data);
            else indicator.next(data);
        }
    }

    const volumeSeries = get(volumeSeriesAtom);
    if (data.volume && volumeSeries && data.time >= (volumeSeries.data().at(-1)!.time as UTCTimestamp)) {
        volumeSeries.update({
            time: data.time,
            value: data.volume,
            color:
                data.close > data.open
                    ? twColors['--color-palette-green-400'] + '4D'
                    : twColors['--color-palette-red-400'] + '4D'
        });
    }

    // const queryClient = get(queryClientAtom);
    // const query = queryClient
    //     .getQueryCache()
    //     .find<TimeSeriesData[]>({ queryKey: [DAILY_STOCK_QKEY, get(localTickerAtom), get(intervalAtom)] });

    // if (isSameTime) {
    //     query!.state.data![query!.state.data!.length - 1] = {
    //         ...data,
    //         time: data.time
    //     };
    // } else {
    //     query!.state.data!.push({
    //         ...data,
    //         time: data.time
    //     });
    // }
});

export const chartPriceRangeChangedEAtom = atomEffect((get, set) => {
    const priceSeries = get(priceSeriesAtom);
    if (!priceSeries) return;

    const onPriceRangeChanged = (newRange: VisiblePriceRangeResult) => {
        if (!newRange) {
            set(visiblePriceRangeAtom, undefined);
        } else {
            set(visiblePriceRangeAtom, {
                maxVisiblePrice: roundValue(newRange.top),
                minVisiblePrice: roundValue(newRange.bottom)
            });
        }
    };

    const visiblePriceRangePrimitive = new VisiblePriceRangeUtil();

    visiblePriceRangePrimitive.priceRangeChanged().subscribe(onPriceRangeChanged);
    priceSeries.attachPrimitive(visiblePriceRangePrimitive);

    return () => {
        visiblePriceRangePrimitive.priceRangeChanged().unsubscribe(onPriceRangeChanged);
        priceSeries.detachPrimitive(visiblePriceRangePrimitive);
    };
});

const whitespaceSeriesAtom = atom((get) => {
    const chartApi = get(stockChartApiAtom);
    if (!chartApi) return;
    return chartApi.addSeries(LineSeries);
});

export const whitespaceSeriesUpdaterEAtom = atomEffect((get, set) => {
    const chartApi = get(stockChartApiAtom);
    const interval = get(intervalAtom);
    const whitespaceSeries = get(whitespaceSeriesAtom);
    whitespaceSeries?.setData([]);
    const { data: events } = get(rawStockEventsQAtom);
    const { data: stockData } = get(stockBarDataWSQAtom);
    if (!events || !chartApi || !stockData || !whitespaceSeries) return;

    const placeholderData = getPlaceHolderStockData(stockData, events, interval);
    whitespaceSeries.setData(placeholderData);
});

export const dividendsPrimitiveInitEatom = atomEffect((get, set) => {
    const interval = get(intervalAtom);
    if (interval !== StockChartInterval.ONE_DAY) return;
    const { data: dividendEvents } = get(rawStockDividendsEventsQAtom);
    const chart = get(stockChartApiAtom);
    const whitespaceSeries = get(whitespaceSeriesAtom);
    if (!dividendEvents || !chart || !whitespaceSeries) return;

    const dividendsPrimitive = new DividendsPrimitive(chart, whitespaceSeries, dividendEvents, {
        onSelectChartStockEvent: (event) => set(stockChartSelectedDividendsEventAtom, event)
    });

    whitespaceSeries.attachPrimitive(dividendsPrimitive);
    set(dividendsPrimitiveAtom, dividendsPrimitive);

    return () => {
        whitespaceSeries.detachPrimitive(dividendsPrimitive);
        set(dividendsPrimitiveAtom, null);
    };
});

export const earningsPrimitiveInitEAtom = atomEffect((get, set) => {
    const interval = get(intervalAtom);
    if (interval !== StockChartInterval.ONE_DAY) return;
    const { data: rawStockEvents, status: eventStatus } = get(rawStockEventsQAtom);
    const chart = get(stockChartApiAtom);
    const whitespaceSeries = get(whitespaceSeriesAtom);
    if (!rawStockEvents || !chart || !whitespaceSeries) return;
    const stockEventsForChart = computeStockEventsForChart(rawStockEvents);

    const earningsPrimitive = new EarningsPrimitive(chart, whitespaceSeries, stockEventsForChart, {
        onSelectChartStockEvent: (event) => set(stockChartSelectedEventAtom, event)
    });

    whitespaceSeries.attachPrimitive(earningsPrimitive);
    set(earningsPrimitiveAtom, earningsPrimitive);

    return () => {
        whitespaceSeries.detachPrimitive(earningsPrimitive);
        set(earningsPrimitiveAtom, null);
    };
});

export const breakEvenPriceLineEAtom = atomEffect((get, set) => {
    const viewType = get(visualizerViewTypeAtom);
    if (viewType !== VisualizerViewType.OPTIONS) return;
    const chartApi = get(stockChartApiAtom);
    if (!chartApi) return;
    const priceSeries = get(priceSeriesAtom);
    if (!priceSeries) return;
    const breakEvenPointArray = get(breakEvenPointsAtom);
    if (!breakEvenPointArray) return;

    const priceLinesArray: Array<IPriceLine> = [];
    const twColors = get(tailwindColorsAtom);
    for (const breakEvenValue of breakEvenPointArray) {
        const priceLine = createStockChartPriceline(priceSeries, breakEvenValue, PriceLineType.BREAKEVEN, twColors);
        if (priceLine) {
            priceLinesArray.push(priceLine);
        }
    }

    return () => {
        for (const line of priceLinesArray) {
            catchError(() => priceSeries.removePriceLine(line));
        }
    };
});

export const currentPriceLineEAtom = atomEffect((get, set) => {
    const chartApi = get(stockChartApiAtom);
    if (!chartApi) return;
    const priceSeries = get(priceSeriesAtom);
    if (!priceSeries) return;
    const lastPrice = get(realtimePriceAtom);
    if (!lastPrice) return;
    const twColors = get(tailwindColorsAtom);
    const lastPriceLine = createStockChartPriceline(priceSeries, lastPrice, PriceLineType.CURRENT_PRICE, twColors);

    return () => {
        if (!lastPriceLine) return;
        catchError(() => priceSeries.removePriceLine(lastPriceLine));
    };
});
