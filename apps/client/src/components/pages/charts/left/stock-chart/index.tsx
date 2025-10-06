import { isMobileAtom, showMobileStocksChartAtom } from '@optionswatch/client/atom/global';
import {
    stockBarDataWSQAtom,
    stockChartAggEAtom,
    stockChartContainerAtom,
    stockChartDimensionAtom,
    stockChartSelectedDividendsEventAtom,
    stockChartSelectedEventAtom,
    stockChartWrapperAtom
} from '@optionswatch/client/atom/visualizer/stocks';
import EarningsPopup from '@optionswatch/client/components/pages/charts/left/stock-chart/earnings-popup';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { useCallback, useEffect, useRef } from 'react';

import { dividendsPrimitiveAtom, earningsPrimitiveAtom, stockChartApiAtom } from '@optionswatch/client/atom/visualizer';

import { hoveredDrawingAtom } from '@optionswatch/client/atom/visualizer/stocks/effect/drawing-tool';
import { lightWeightChartConfig } from '@optionswatch/client/atom/visualizer/stocks/util';
import { TWContextMenu, TWContextMenuTrigger, TWPopover, TWPopoverTrigger } from '@optionswatch/client/ui';
import { createChart } from 'lightweight-charts';
import { ReactComponent as Logo } from '../../../../../../public/logo-white.svg';
import { tailwindColorsAtom } from '../../../../../atom/global/theme';
import SelectedRowInfo from '../top/selected-row-info';
import { BottomBar } from './bottom-bar';
import DrawingContextMenu from './context-menu/index';
import DividendsPopup from './dividends-popup/index';

function StockChart() {
    useAtom(stockChartAggEAtom);

    const isMobile = useAtomValue(isMobileAtom);
    const mobileShow = useAtomValue(showMobileStocksChartAtom);
    const priceSeriesPrimitive = useAtomValue(earningsPrimitiveAtom);
    const dividendSeriesPrimitive = useAtomValue(dividendsPrimitiveAtom);
    const [selectedEarningsEvent, setSelectedEarningsEvent] = useAtom(stockChartSelectedEventAtom);
    const [selectedDividendEvent, setSelectedDividendEvent] = useAtom(stockChartSelectedDividendsEventAtom);
    const twColors = useAtomValue(tailwindColorsAtom);

    const hoveredDrawing = useAtomValue(hoveredDrawingAtom);
    const { width, height } = useAtomValue(stockChartDimensionAtom);

    const { data, isPending, error } = useAtomValue(stockBarDataWSQAtom);

    const setStockChartApi = useSetAtom(stockChartApiAtom);
    const setContainer = useSetAtom(stockChartContainerAtom);
    const containerRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (!containerRef.current) return;

        const { width, height } = containerRef.current.getBoundingClientRect();
        const config = lightWeightChartConfig({ width, height, horizCrosshair: true, twColors });
        const chart = createChart(containerRef.current, config);

        setStockChartApi(chart);

        setContainer(containerRef.current);

        return () => {
            chart.remove();
            setStockChartApi(null);
        };
    }, [setStockChartApi]);

    const stockChartWrapper = useSetAtom(stockChartWrapperAtom);
    const chartWrapperRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (!chartWrapperRef.current) return;
        stockChartWrapper(chartWrapperRef.current);
    }, [chartWrapperRef.current]);

    const onEarningsPopupClose = useCallback(() => {
        setSelectedEarningsEvent(null);
        priceSeriesPrimitive?.onClick(null);
    }, [setSelectedEarningsEvent, priceSeriesPrimitive]);

    // const onDividendsPopupClose = useCallback(() => {
    //     setStockChartSelectedDividendsEvent(null);
    //     priceSeriesPrimitive?.onClick(null);
    // }, [setStockChartSelectedDividendsEvent, priceSeriesPrimitive]);

    return (
        <>
            <div className="relative bg-palette-black rounded-[6px] overflow-hidden h-full">
                {width && (mobileShow || !isMobile) && <SelectedRowInfo />}
                <TWContextMenu>
                    <TWPopover
                        open={!!selectedDividendEvent || !!selectedEarningsEvent}
                        onOpenChange={(open) => {
                            if (open) return;
                            setSelectedDividendEvent(null);
                            setSelectedEarningsEvent(null);
                            priceSeriesPrimitive?.onClick(null);
                            dividendSeriesPrimitive?.onClick(null);
                        }}
                    >
                        <TWPopoverTrigger asChild>
                            <TWContextMenuTrigger
                                asChild
                                disabled={!hoveredDrawing.current}
                                onContextMenu={(e) => {
                                    if (!hoveredDrawing.current) e.preventDefault();
                                }}
                            >
                                <div
                                    ref={containerRef}
                                    className="w-full relative"
                                    style={{
                                        height
                                    }}
                                >
                                    <span
                                        className="not-data-show:pointer-events-none w-full h-full top-0 left-0 absolute bg-palette-black z-50 duration-100 transition-opacity opacity-0 data-show:opacity-40"
                                        // we only want to show this between charts (not on first load)
                                        data-show={isPending || undefined}
                                    />
                                </div>
                            </TWContextMenuTrigger>
                        </TWPopoverTrigger>

                        <DividendsPopup />
                        <EarningsPopup />
                    </TWPopover>
                    <DrawingContextMenu />
                </TWContextMenu>

                <Logo
                    style={{
                        position: 'absolute',
                        bottom: '80px',
                        zIndex: 101,
                        left: '8px'
                    }}
                />
                {!isPending && (!data || data.length == 0) && (
                    <div className="absolute top-[45%] left-[calc(50%-160px)] z-50 flex flex-col items-center text-center text-gray-500 gap-2 bg-gray-950/80 p-4 rounded-lg">
                        <span>No data available</span>
                        <span>Please try searching for a different ticker.</span>
                        <span>{JSON.stringify(error)}</span>
                    </div>
                )}
                <BottomBar />
            </div>

            {/* <DividendsPopup selectedEvent={stockChartSelectedDividendsEvent} onClose={onDividendsPopupClose} /> */}
        </>
    );
}

export default StockChart;
