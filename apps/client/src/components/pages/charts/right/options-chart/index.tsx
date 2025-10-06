import {
    expectedMovePercentileAtom,
    expectedMoveRangeAtom,
    optionChartComputedPointsAtom,
    percentageCalculationFunctionAtom,
    selectedOptionQAtom,
    stockBarDataWSQAtom,
    stockChartApiAtom,
    stockChartDimensionAtom,
    visiblePriceRangeAtom
} from '@optionswatch/client/atom/visualizer';
import { priceSeriesAtom } from '@optionswatch/client/atom/visualizer/stocks/effect/series';
import WarningCircleIcon from '@optionswatch/client/components/common/icons/warning-circle';
import { useAtomValue } from 'jotai';
import { MouseEventParams, Time } from 'lightweight-charts';
import { useEffect, useState } from 'react';
import { OptionChartCanvas } from './canvas';
import { tailwindColorsAtom } from '../../../../../atom/global/theme';

export default function OptionsChartNew() {
    const optionChartData = useAtomValue(optionChartComputedPointsAtom);
    const { data, xYMinMax, breakEvenPointArray, netCreditOrDebit, maxProfit, maxLoss } = optionChartData ?? {};
    const { height } = useAtomValue(stockChartDimensionAtom);
    // we need to store this ref in a state as we need to initialize the chart in an effect
    const [chartContainerRef, setChartContainerRef] = useState<HTMLDivElement | null>(null);
    const [chart, setChart] = useState<OptionChartCanvas | null>(null);
    const [expectedMoveLower, expectedMoveUpper] = useAtomValue(expectedMoveRangeAtom) ?? [];
    const percentile = useAtomValue(expectedMovePercentileAtom);
    const stockChartApi = useAtomValue(stockChartApiAtom);
    const stockSeriesApi = useAtomValue(priceSeriesAtom);
    const { minVisiblePrice, maxVisiblePrice } = useAtomValue(visiblePriceRangeAtom) ?? {};
    const { isError, isPending: optionChainIsPending } = useAtomValue(selectedOptionQAtom);
    const twColors = useAtomValue(tailwindColorsAtom);
    const { isPending: stockCandlesArePending } = useAtomValue(stockBarDataWSQAtom);

    // use both so the options chart never shows whilst the stock chart is still loading
    const isPending = optionChainIsPending || stockCandlesArePending;

    const getPercentage = useAtomValue(percentageCalculationFunctionAtom);

    // init
    useEffect(() => {
        if (!chartContainerRef) return;

        const chart = new OptionChartCanvas(chartContainerRef, twColors);
        chart.addVerticalLine(0);

        setChart(chart);

        return () => chart.cleanup();
    }, [chartContainerRef]);

    useEffect(() => {
        if (!chart || !height) return;
        chart.setHeight(height - 26);
    }, [height]);

    // set data + breakeven line
    useEffect(() => {
        if (!chart || !data || !minVisiblePrice || !maxVisiblePrice || !maxLoss === undefined || isPending) return;

        const finalData = data.map((row) => ({ time: row.y, value: row.x }));
        if ((!maxLoss && maxLoss != 0) || (!maxProfit && maxProfit != 0)) return;
        chart.set(finalData, maxProfit, maxLoss);
        chart.clearHorizontalLines();
        if (breakEvenPointArray) {
            for (const point of breakEvenPointArray) {
                if (!point) continue;
                chart.addHorizontalLine(point, '$' + point.toFixed(2));
            }
        }

        if (stockChartApi && stockChartApi.panes().length > 1) {
            const secondPaneHeight = stockChartApi.panes()[1].getHeight();
            chart.setBottomPadding(secondPaneHeight);
        } else {
            chart.setBottomPadding(0);
        }

        chart.setGetCrosshairPercent(getPercentage);

        chart.setPriceRange(minVisiblePrice, maxVisiblePrice);
        chart.draw();
    }, [chart, data, maxLoss, getPercentage, isPending, stockChartApi]);

    // useEffect(() => {
    //     if (!chart || !minVisiblePrice || !maxVisiblePrice) return;
    //     chart.setPriceRange(minVisiblePrice, maxVisiblePrice);
    //     chart.draw();
    // }, [minVisiblePrice, maxVisiblePrice]);

    // set fill range
    useEffect(() => {
        if (!chart) return;
        chart.fillRange(expectedMoveLower, expectedMoveUpper, 'Expected move', percentile + '%');
        chart.draw();
    }, [chart, expectedMoveLower, expectedMoveUpper, percentile]);

    useEffect(() => {
        if (!stockChartApi || !chart || !stockSeriesApi) return;

        const handleStockChartMove = (e: MouseEventParams) => {
            const hoverPrice = e.paneIndex !== 0 || !e.point ? null : stockSeriesApi.coordinateToPrice(e.point.y);
            chart.updateCrosshair(hoverPrice);
        };

        const handleOptionsChartMove = (price: number | null) => {
            if (stockSeriesApi.data().length === 0) return;
            stockChartApi.setCrosshairPosition(price ?? 0, 0 as Time, stockSeriesApi);
        };

        stockChartApi.subscribeCrosshairMove(handleStockChartMove);
        chart.subscribeCrosshairMove(handleOptionsChartMove);

        return () => {
            stockChartApi.unsubscribeCrosshairMove(handleStockChartMove);
            chart.unsubscribeCrosshairMove();
        };
    }, [stockChartApi, stockSeriesApi, chart]);

    if (isError) {
        return (
            <div
                style={{
                    width: '295px',
                    height,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    textAlign: 'center'
                }}
            >
                <WarningCircleIcon />
                <span
                    style={{
                        marginTop: '20px',
                        opacity: 0.5
                    }}
                >
                    No data found for this contract.
                </span>
                <span style={{ opacity: 0.5 }}>Please try again when markets are open.</span>
            </div>
        );
    }

    // if (!data || !optionLegs) {
    //     return (
    //         <div
    //             style={{
    //                 width: '295px',
    //                 height,
    //                 display: 'flex',
    //                 justifyContent: 'center',
    //                 alignItems: 'center'
    //             }}
    //         >
    //             <CircularProgress />
    //         </div>
    //     );
    // }

    return (
        <div
            className="w-[295px] relative"
            style={{
                height: height ? height - 26 : undefined
            }}
            ref={setChartContainerRef}
        >
            <span
                className="not-data-show:pointer-events-none w-full h-full top-0 left-0 absolute bg-palette-black z-50 duration-100 transition-opacity opacity-0 data-show:opacity-40"
                data-show={isPending || undefined}
            />
        </div>
    );
}
