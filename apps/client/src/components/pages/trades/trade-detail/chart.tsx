import { atom, useAtom, useAtomValue, useSetAtom } from 'jotai';
import { atomEffect } from 'jotai-effect';
import {
    IChartApi,
    ISeriesApi,
    LineSeries,
    SeriesMarker,
    Time,
    createChart,
    createSeriesMarkers
} from 'lightweight-charts';
import { useEffect, useRef } from 'react';
import {
    singularTradeQAtom,
    tradeDetailStockDataQAtom,
    tradeDetailStockInfoAtom
} from '@optionswatch/client/atom/trades';
import { lineChartConfig } from '../config';

import { Broker } from '@optionswatch/common';
import { brokerLacksTimeInformation, isOptionTrade } from '@optionswatch/utils';
import { TRADE_JOURNAL_DOWN_COLOR, TRADE_JOURNAL_UP_COLOR, unixAsNYCTime } from '../util';
import { InfoTooltip, Spinner } from '@optionswatch/client/ui';
import { tailwindColorsAtom } from '@optionswatch/client/atom/global/theme';

const lineChartContainerAtom = atom<HTMLDivElement | null>(null);
const lineChartAtom = atom<IChartApi | null>(null);
const lineSeriesAtom = atom<ISeriesApi<'Line'> | null>(null);

export const lineChartInitEAtom = atomEffect((get, set) => {
    const container = get(lineChartContainerAtom);
    if (!container) return;
    const existingChartApi = get(lineChartAtom);
    if (existingChartApi) return;
    const { width, height } = container.getBoundingClientRect();
    const twColors = get(tailwindColorsAtom);
    const config = lineChartConfig({ twColors, width, height });
    const chartApi = createChart(container, config);
    const handleResize = () => {
        chartApi.timeScale().fitContent();
    };
    window.addEventListener('resize', handleResize);
    set(lineChartAtom, chartApi);
    return () => {
        window.removeEventListener('resize', handleResize);
        chartApi?.remove();
        set(lineChartAtom, null);
    };
});

function getClosestTime(data, target) {
    let prevDiff: number | null = null;
    for (const row of data) {
        const diff = Math.abs(target - row.time.epoch);
        if (prevDiff !== null && diff > prevDiff) {
            return row;
        }
        prevDiff = diff;
    }
    return null;
}

export const lineSeriesEAtom = atomEffect((get, set) => {
    const chartApi = get(lineChartAtom);
    const { data } = get(tradeDetailStockDataQAtom);
    const { data: trade } = get(singularTradeQAtom);
    const tradeInfo = get(tradeDetailStockInfoAtom);
    if (!data || !chartApi || !trade || !tradeInfo) return;

    const priceSeries = chartApi.addSeries(LineSeries, {
        color: '#FFFFFF80',
        lineWidth: 2,
        priceLineVisible: false,
        lastValueVisible: false
    });

    const roundedExecutionTimes = trade.executions.map((execution) => {
        return Math.floor(execution.ts / tradeInfo.intervalS) * tradeInfo.intervalS;
    });
    const closestRowToStart = getClosestTime(data.data, roundedExecutionTimes[0]);
    const closestRowToEnd = getClosestTime(data.data, roundedExecutionTimes[roundedExecutionTimes.length - 1]);
    const startIdx = data.data.indexOf(closestRowToStart);
    const endIdx = data.data.indexOf(closestRowToEnd);

    // aim for 200 bars with a small data set
    let padding = (200 - (endIdx - startIdx)) / 2;
    if (padding < 0) {
        padding = 20;
    }
    const finalData = data.data.slice(
        startIdx - padding < 0 ? 0 : startIdx - padding,
        endIdx + padding > data.data.length ? data.data.length : endIdx + padding
    );

    priceSeries.setData(
        finalData.map((row) => {
            return { time: unixAsNYCTime(row.time.epoch) as Time, value: row.close! };
        })
    );
    const seriesMarkers = createSeriesMarkers(priceSeries);
    if (!isOptionTrade(trade)) {
        seriesMarkers.setMarkers(
            roundedExecutionTimes.map((time, idx) => {
                const execution = trade.executions[idx];
                const isBuy = execution.quantity > 0;
                return {
                    time: unixAsNYCTime(time) as Time,
                    position: isBuy ? 'aboveBar' : 'belowBar',
                    color: isBuy ? TRADE_JOURNAL_UP_COLOR : TRADE_JOURNAL_DOWN_COLOR,
                    shape: isBuy ? 'arrowDown' : 'arrowUp',
                    size: 1
                };
            })
        );
    } else {
        // {timestamp: index[]}
        const executionGroups: { [key: number]: number[] } = {};
        for (let idx = 0; idx < trade.executions.length; idx++) {
            const timestamp = roundedExecutionTimes[idx];
            if (!(timestamp in executionGroups)) {
                executionGroups[timestamp] = [];
            }
            executionGroups[timestamp].push(idx);
        }
        const markers: SeriesMarker<Time>[] = [];
        for (const [ts, indexes] of Object.entries(executionGroups)) {
            const executions = indexes.map((idx) => trade.executions[idx]);
            const totalPrice = executions.reduce((acc, exec) => acc + exec.price, 0);
            const color =
                totalPrice > 0
                    ? TRADE_JOURNAL_DOWN_COLOR
                    : totalPrice < 0
                    ? TRADE_JOURNAL_UP_COLOR
                    : 'rgb(70, 122, 254)';

            markers.push({
                time: unixAsNYCTime(parseInt(ts)) as Time,
                color,
                shape: 'arrowDown',
                position: 'aboveBar',
                size: 1
            });
        }
        seriesMarkers.setMarkers(markers);
    }
    chartApi.timeScale().fitContent();

    chartApi.applyOptions({
        timeScale: { timeVisible: tradeInfo.intervalS < 60 * 60 * 24 }
    });

    set(lineSeriesAtom, priceSeries);

    return () => {
        get(lineChartAtom)?.removeSeries(priceSeries);
        set(lineSeriesAtom, null);
    };
});

export default function TradeDetailStockChart() {
    const { data: trade } = useAtomValue(singularTradeQAtom);
    const { isPending } = useAtomValue(tradeDetailStockDataQAtom);
    const tradeInfo = useAtomValue(tradeDetailStockInfoAtom);

    useAtom(lineChartInitEAtom);
    useAtom(lineSeriesEAtom);
    // const [totalPL, setTotalPL] = useState<string[] | null>(null);

    const setLineChartContainer = useSetAtom(lineChartContainerAtom);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setLineChartContainer(containerRef?.current);
    }, [setLineChartContainer]);

    if (!trade) return null;
    return (
        <div className="v-flex flex-col bg-gray-900 rounded-md w-full h-full">
            <div className="mt-5 flex items-center mb-2.5 ml-5 gap-2">
                <span className="text-gray-500">
                    {trade.symbol} {tradeInfo && tradeInfo.interval}
                </span>
                <InfoTooltip side="bottom" className="max-w-52">
                    Trade entry/exit locations
                </InfoTooltip>
                {brokerLacksTimeInformation(trade.broker) && (
                    <span className="text-sm text-gray-500">
                        Note:{' '}
                        {trade.broker == Broker.SCHWAB
                            ? 'Schwab'
                            : trade.broker == Broker.FIDELITY
                            ? 'Fidelity'
                            : trade.broker == Broker.ROBINHOOD
                            ? 'Robinhood'
                            : ''}{' '}
                        trades do not include time data, so marker locations may be inaccurate.
                    </span>
                )}
            </div>
            {isPending && <Spinner className="m-auto" />}
            <div
                ref={containerRef}
                style={{
                    height: isPending ? '0%' : '100%',
                    position: 'relative'
                }}
            ></div>
        </div>
    );
}
