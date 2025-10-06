import { atom, useAtom, useAtomValue, useSetAtom } from 'jotai';
import { atomEffect } from 'jotai-effect';
import { BaselineSeries, IChartApi, ISeriesApi, LineStyle, Time, createChart } from 'lightweight-charts';
import { useEffect, useRef, useState } from 'react';
import { costBasisQAtom, cumulativeTradeDataAtom } from '@optionswatch/client/atom/trades';
import { lineChartConfig } from '../config';
import { ReactComponent as Logo } from '../../../../../public/logo-white.svg';
import { TRADE_JOURNAL_DOWN_COLOR, TRADE_JOURNAL_UP_COLOR, colorCurrency } from '../util';
import { InfoTooltip } from '@optionswatch/client/ui';
import { tailwindColorsAtom } from '@optionswatch/client/atom/global/theme';

// TODO move this to atoms directory
const lineChartContainerAtom = atom<HTMLDivElement | null>(null);
const lineChartAtom = atom<IChartApi | null>(null);
const lineSeriesAtom = atom<ISeriesApi<'Baseline'> | null>(null);

const lineChartInitEAtom = atomEffect((get, set) => {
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
        chartApi?.remove();
        window.removeEventListener('resize', handleResize);
        set(lineChartAtom, null);
    };
});

const lineSeriesEAtom = atomEffect((get, set) => {
    const chartApi = get(lineChartAtom);
    const data = get(cumulativeTradeDataAtom);
    if (!data || !chartApi) return;

    const priceSeries = chartApi.addSeries(BaselineSeries, {
        priceLineVisible: false,
        lastValueVisible: false,
        topLineColor: TRADE_JOURNAL_UP_COLOR,
        bottomLineColor: TRADE_JOURNAL_DOWN_COLOR,
        topFillColor1: TRADE_JOURNAL_UP_COLOR + '80',
        topFillColor2: TRADE_JOURNAL_UP_COLOR + '01',
        bottomFillColor1: TRADE_JOURNAL_DOWN_COLOR + '01',
        bottomFillColor2: TRADE_JOURNAL_DOWN_COLOR + '80'
    });
    priceSeries.setData(data.map((row) => ({ time: row.time as number as Time, value: row.value })));

    priceSeries.createPriceLine({ price: 0, color: '#3F3F3F', lineStyle: LineStyle.Solid, axisLabelVisible: false });

    chartApi.timeScale().fitContent();

    set(lineSeriesAtom, priceSeries);

    return () => {
        get(lineChartAtom)?.removeSeries(priceSeries);
        set(lineSeriesAtom, null);
    };
});

export default function LineChart() {
    useAtom(lineChartInitEAtom);
    useAtom(lineSeriesEAtom);
    const tradeData = useAtomValue(cumulativeTradeDataAtom);
    const [totalPL, setTotalPL] = useState<string[] | null>(null);
    const costBasis = useAtomValue(costBasisQAtom);
    const setLineChartContainer = useSetAtom(lineChartContainerAtom);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setLineChartContainer(containerRef?.current);
    }, [containerRef]);

    useEffect(() => {
        if (tradeData && tradeData.length > 0) {
            const totalPL = tradeData[tradeData.length - 1].value;
            const coloredPL = colorCurrency(totalPL);
            setTotalPL(coloredPL.some((val) => val == null) ? null : (coloredPL as string[]));
        } else {
            setTotalPL(null);
        }
    }, [tradeData]);

    return (
        <div className="v-flex bg-gray-900 rounded-md overflow-hidden h-full w-1/2">
            <div className="mt-5 flex items-center mb-2.5 ml-5 gap-2">
                <span className="text-gray-500">Realized P&L</span>
                <InfoTooltip side="bottom" className="max-w-52">
                    The total profit or loss accumulated over all imported trades.
                </InfoTooltip>
            </div>
            <div
                ref={containerRef}
                style={{
                    height: 'calc(100% - 50px)', // chart full height - chart header height
                    display: 'flex',
                    flexGrow: 1,
                    position: 'relative'
                }}
            >
                <div
                    className="group font-rethink-sans"
                    style={{
                        display: 'flex',
                        position: 'absolute',
                        marginLeft: '20px',
                        marginTop: '8px',
                        gap: '12px',
                        alignItems: 'flex-end'
                    }}
                    data-direction={totalPL ? totalPL[1] : undefined}
                >
                    <span className="text-2xl font-rethink-sans text-price-group">{`${
                        totalPL ? totalPL[0] : '–'
                    }`}</span>
                    {costBasis !== undefined && tradeData && tradeData.length > 0 && (
                        <span className="text-xl text-price-group">
                            {((tradeData[tradeData.length - 1].value / costBasis) * 100).toFixed(2) + ' %'}
                        </span>
                    )}
                </div>
                <Logo
                    style={{
                        position: 'absolute',
                        top: '-40px',
                        zIndex: 10,
                        right: '20px'
                    }}
                />
            </div>
        </div>
    );
}
