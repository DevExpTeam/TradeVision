import { catchError } from '@optionswatch/utils';
import { atom } from 'jotai';
import { atomEffect, withAtomEffect } from 'jotai-effect';
import { CandlestickData, HistogramData, MismatchDirection, MouseEventParams, Time } from 'lightweight-charts';
import moment from 'moment';
import { stockChartApiAtom } from '../../shared';
import { stockChartTimeHoveredAtom } from '../chart/hover';
import { debounceImmediate } from '../util';
import { priceSeriesAtom, volumeSeriesAtom } from './series';
import { stockChartContainerAtom } from '../chart';

export const stockChartIsHoveredAtom = withAtomEffect(atom(true), (get, set) => {
    const container = get(stockChartContainerAtom);
    if (!container) return;

    const handleMouseOver = () => set(stockChartIsHoveredAtom, true);
    const handleMouseOut = () => set(stockChartIsHoveredAtom, false);

    container.addEventListener('mouseover', handleMouseOver);
    container.addEventListener('mouseout', handleMouseOut);

    return () => {
        container.removeEventListener('mouseover', handleMouseOver);
        container.removeEventListener('mouseout', handleMouseOut);
    };
});

export const hoverPriceCrosshairMoveSubEAtom = atomEffect((get, set) => {
    get(stockChartIsHoveredAtom);
    const chartApi = get(stockChartApiAtom);
    if (!chartApi) return;

    const priceSeries = get(priceSeriesAtom);
    const volumeSeries = get(volumeSeriesAtom);
    if (!priceSeries || !volumeSeries) return;
    // const dateToPriceMap = get(dailyStockDataMapQAtom).data;
    // if (!dateToPriceMap) return;
    // const events = get(stockEventsQAtom).data;
    // const theme = get(themeAtom);

    const onCrosshairMoveHandle = (param: MouseEventParams) => {
        const isHovered = get(stockChartIsHoveredAtom);

        const lastBar = priceSeries.data().at(-1) as CandlestickData<Time>;

        if (!isHovered) {
            set(stockChartTimeHoveredAtom, {});
            return;
        }
        const dateString = param.time ? moment((param.time as number) * 1000).format('YYYY-MM-DD') : undefined;

        // const selectedDatePriceData = dateString ? dateToPriceMap[param.time as number] : undefined;
        const logicalIndex = param.logical as number;
        const [currentBar, prevBar] = [
            priceSeries.dataByIndex(logicalIndex),
            priceSeries.dataByIndex(logicalIndex - 1, MismatchDirection.NearestLeft)
        ] as CandlestickData<Time>[];

        const currentVolume = volumeSeries.dataByIndex(
            logicalIndex,
            MismatchDirection.NearestLeft
        ) as HistogramData<Time>;

        const selectedDateDirectionColor = !prevBar
            ? '#1EB668'
            : !currentBar?.open || !currentBar?.close
            ? undefined
            : currentBar.close < currentBar.open
            ? '#FF2A2A'
            : '#1EB668';

        // Have to change .find if there are more types of events in the future
        // const filteredEvent = events?.find((e) => e.dateString === dateString);
        // earningsReleased = true means it is in the past. So inverse of earningsReleased is in the future
        // const isFutureEvent = !filteredEvent?.earningsReleased;

        // const vertHoverlineColor = filteredEvent
        //     ? isFutureEvent
        //         ? alpha(theme.palette.colors.purple, 0.6)
        //         : alpha(theme.palette.success.main, 0.6)
        //     : alpha(theme.palette.grey.A400, 0.6);
        // chartApi.applyOptions({
        //     crosshair: {
        //         mode: 0,
        //         vertLine: {
        //             color: vertHoverlineColor
        //         }
        //     }
        // });

        set(stockChartTimeHoveredAtom, {
            date: dateString,
            selectedDateStockPrice: currentBar?.close,
            selectedDateStockVolume: currentVolume?.value,
            selectedDateStockVolumeColor: selectedDateDirectionColor,
            selectedDateDirectionColor,
            isUp: !currentBar?.close || !lastBar?.close ? undefined : currentBar.close > currentBar.open
            // isEarningsEvent: !!filteredEvent,
            // isFutureEvent
        });
    };

    const debounced = debounceImmediate(onCrosshairMoveHandle, 10);

    chartApi.subscribeCrosshairMove(debounced);

    return () => {
        catchError(() => {
            chartApi.unsubscribeCrosshairMove(debounced);
        });
    };
});
