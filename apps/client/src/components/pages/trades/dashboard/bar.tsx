import { TRADE_JOURNAL_DOWN_COLOR, TRADE_JOURNAL_UP_COLOR } from '../util';
import { useEffect } from 'react';
import { atom, useAtom, useAtomValue, useSetAtom } from 'jotai';
import { atomEffect } from 'jotai-effect';
import { HistogramSeries, IChartApi, ISeriesApi, LineStyle, Time, createChart } from 'lightweight-charts';
import { useRef } from 'react';
import { dailyTradeProfitQAtom as dailyTradeProfitAtom } from '@optionswatch/client/atom/trades';
import { lineChartConfig } from '../config';
import { InfoTooltip } from '@optionswatch/client/ui';
import { tailwindColorsAtom } from '@optionswatch/client/atom/global/theme';

// TODO move this to atoms directory
const barChartContainerAtom = atom<HTMLDivElement | null>(null);
const barChartAtom = atom<IChartApi | null>(null);
const barSeriesAtom = atom<ISeriesApi<'Histogram'> | null>(null);

export const barChartInitEAtom = atomEffect((get, set) => {
    const container = get(barChartContainerAtom);
    if (!container) return;
    const existingChartApi = get(barChartAtom);
    if (existingChartApi) return;
    const { width, height } = container.getBoundingClientRect();
    const twColors = get(tailwindColorsAtom);
    const config = lineChartConfig({ twColors, width, height });
    // const config = {};
    const chartApi = createChart(container, config);

    const handleResize = () => {
        chartApi.timeScale().fitContent();
    };
    window.addEventListener('resize', handleResize);

    set(barChartAtom, chartApi);
    return () => {
        window.removeEventListener('resize', handleResize);
        chartApi?.remove();
        set(barChartAtom, null);
    };
});

export const barSeriesEAtom = atomEffect((get, set) => {
    const chartApi = get(barChartAtom);
    const data = get(dailyTradeProfitAtom);
    if (!data || !chartApi) return;

    const priceSeries = chartApi.addSeries(HistogramSeries, {
        priceLineVisible: false,
        lastValueVisible: false
    });

    priceSeries.setData(
        data.map((row) => ({
            ...row,
            time: row.time as Time,
            color: row.value > 0 ? TRADE_JOURNAL_UP_COLOR + 'D0' : TRADE_JOURNAL_DOWN_COLOR + 'D0'
        }))
    );

    priceSeries.createPriceLine({ price: 0, color: '#3F3F3F', lineStyle: LineStyle.Solid, axisLabelVisible: false });

    chartApi.timeScale().fitContent();

    set(barSeriesAtom, priceSeries);

    return () => {
        get(barChartAtom)?.removeSeries(priceSeries);
        set(barSeriesAtom, null);
    };
});

export default function DailyProfitBarChart() {
    useAtom(barChartInitEAtom);
    useAtom(barSeriesEAtom);
    const chart = useAtomValue(barChartAtom);
    const data = useAtomValue(dailyTradeProfitAtom);

    const setbarChartContainer = useSetAtom(barChartContainerAtom);
    const containerRef = useRef<HTMLDivElement>(null);
    const paneRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setbarChartContainer(containerRef?.current);
    }, [containerRef]);

    useEffect(() => {
        if (!chart || !paneRef?.current) return;

        const handleResize = () => {
            if (!paneRef?.current) return;
            const { width, height } = paneRef.current.getBoundingClientRect();
            chart.resize(width, height - 20);
        };

        document.addEventListener('resize', handleResize);

        return () => {
            document.removeEventListener('resize', handleResize);
        };
    }, [paneRef?.current, chart]);

    return (
        <div className="v-flex bg-gray-900 rounded-md h-full w-1/2 overflow-hidden max-h-full" ref={paneRef}>
            <div className="mt-5 flex items-center mb-2.5 ml-5 gap-2">
                <span className="text-gray-500">Daily Performance</span>
                <InfoTooltip side="bottom" className="max-w-52">
                    The total profit or loss accumulated over all imported trades.
                </InfoTooltip>
            </div>
            <div
                ref={containerRef}
                style={{
                    height: 'calc(100% - 50px)', // chart full height - chart header height
                    display: 'flex'
                }}
            />
        </div>
    );
}
