import {
    ColorType,
    IRange,
    LineData,
    LineSeries,
    LineWidth,
    SeriesMarker,
    Time,
    createChart,
    createSeriesMarkers
} from 'lightweight-charts';
import moment from 'moment';
import { FC, ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { getDateBeforeEpoch } from '@optionswatch/client/atom/visualizer/stocks/util';
import {
    HomepageStockData,
    MOBILE_PHONE_ADAPTIVE_WIDTH,
    ScreenerRecord,
    StockChartDateRange,
    StockChartRecord,
    TrendsAlertTypeA0,
    TrendsAllPredictionsResponse
} from '@optionswatch/common';
import { lightWeightTimeToDateString } from '@optionswatch/utils';
import { getMonthRangeValue, ranges, trendLineMapper } from './utils';

import { useIsMobilePhone } from '@optionswatch/client/hooks';
import { Spinner } from '@optionswatch/client/ui';

type ScreenerStockData = ScreenerRecord & { symbol: string };
interface IProps {
    stockData: HomepageStockData | ScreenerStockData;
    predictionsData: TrendsAllPredictionsResponse['data'] | null;
    priceData: StockChartRecord[];
    headerAdornment?: ReactNode;
    isLoading?: boolean;
    wrapperClassName?: string;
    headerClassName?: string;
    scrollable?: boolean;
    useDateRange?: boolean;
    breakoutsData?: string[];
    isLanding?: boolean;
}

export const Chart: FC<IProps> = ({
    isLanding,
    predictionsData,
    priceData,
    stockData,
    headerAdornment,
    isLoading,
    wrapperClassName,
    headerClassName,
    scrollable,
    useDateRange = true,
    breakoutsData
}) => {
    const chartContainerRef = useRef<HTMLDivElement | null>(null);
    const tooltipRef = useRef<HTMLDivElement | null>(null);
    const subHeaderRef = useRef<HTMLDivElement | null>(null);
    const isMobilePhone = useIsMobilePhone(MOBILE_PHONE_ADAPTIVE_WIDTH);

    const [selectedRange, setSelectedRange] = useState<StockChartDateRange | 'ALL'>(
        isMobilePhone ? StockChartDateRange.ONE_MONTH : 'ALL'
    );
    const [selectedRangeValue, setSelectedRangeValue] = useState<IRange<Time> | null>(
        isMobilePhone ? getMonthRangeValue() : null
    );

    const [tooltipData, setTooltipData] = useState<{
        price: number;
        time: string;
        prediction?: TrendsAlertTypeA0;
    } | null>(null);

    const predictionDates = useMemo(() => predictionsData && Object.keys(predictionsData), [predictionsData]);
    const priceDates = useMemo(
        () => new Set(priceData.map(({ time }) => lightWeightTimeToDateString(time))),
        [priceData]
    );

    useEffect(() => {
        if (chartContainerRef.current && tooltipRef.current) {
            const { clientWidth, clientHeight } = chartContainerRef.current;

            const chart = createChart(chartContainerRef.current, {
                layout: {
                    background: { type: ColorType.Solid, color: 'transparent' },
                    textColor: '#6C6E78',
                    fontFamily: 'Rethink Sans, sans-serif'
                },
                width: clientWidth,
                height: clientHeight,
                rightPriceScale: { visible: true, borderVisible: false, ticksVisible: false },
                timeScale: { visible: true, borderVisible: false },
                grid: {
                    vertLines: { visible: false },
                    horzLines: { visible: false }
                },
                handleScroll: {
                    mouseWheel: false,
                    pressedMouseMove: scrollable ?? false,
                    horzTouchDrag: true,
                    vertTouchDrag: true
                },
                handleScale: {
                    axisPressedMouseMove: false,
                    mouseWheel: scrollable ?? false,
                    pinch: true
                },
                crosshair: {
                    mode: 0,
                    horzLine: {
                        visible: false,
                        labelVisible: false
                    },
                    vertLine: {
                        visible: true,
                        labelVisible: false,
                        color: '#585B63',
                        style: 0
                    }
                }
            });

            const lineSeries = chart.addSeries(LineSeries, {
                color: '#6C6E78',
                lineWidth: 2,
                lineType: 2,
                priceLineVisible: false,
                lastValueVisible: false
            });

            const seriesData = priceData.map(({ time, close }) => {
                const date = moment(time.epoch * 1000).format('YYYY-MM-DD');

                const prediction = predictionsData?.[date] || null;
                const i = predictionDates?.findIndex((d) => d === date);
                const previousPrediction =
                    (predictionsData && predictionDates && i && predictionsData[predictionDates[i - 1]]) || null;

                const getLineColor = (
                    prediction: TrendsAlertTypeA0 | null,
                    previousPrediction: TrendsAlertTypeA0 | null
                ) => {
                    if (!prediction) {
                        return '#6C6E78';
                    }
                    if (
                        [TrendsAlertTypeA0.BUY, TrendsAlertTypeA0.EXIT].includes(prediction) &&
                        prediction !== previousPrediction
                    ) {
                        return prediction === TrendsAlertTypeA0.BUY ? '#1EB668' : '#FF2A2A';
                    } else if (prediction > TrendsAlertTypeA0.NEUTRAL) {
                        return '#1EB668';
                    }
                };
                return {
                    time: moment(time.epoch * 1000).format('YYYY-MM-DD'),
                    value: close,
                    color: getLineColor(prediction, previousPrediction)
                };
            });
            lineSeries.setData(seriesData);

            const currentPriceLine = {
                price:
                    ((stockData as HomepageStockData)?.lastPrice ||
                        (stockData as ScreenerStockData)?.stockPriceCurrent) ??
                    0,
                color: '#3179F5',
                lineWidth: 2 as LineWidth,
                lineStyle: 2, // LineStyle.Dashed
                axisLabelVisible: true
            };
            lineSeries.createPriceLine(currentPriceLine);

            const markers: SeriesMarker<Time>[] = [];
            if (predictionDates && predictionsData) {
                predictionDates?.forEach((date, i) => {
                    if (!priceDates.has(date)) return;
                    const currentValue = predictionsData[date];
                    const previousValue = predictionsData[predictionDates[i - 1]];
                    if (
                        [TrendsAlertTypeA0.BUY, TrendsAlertTypeA0.EXIT].includes(currentValue) &&
                        currentValue !== previousValue
                    ) {
                        markers.push({
                            time: date,
                            position: currentValue === TrendsAlertTypeA0.BUY ? 'inBar' : 'inBar',
                            color: trendLineMapper[currentValue].color,
                            shape: currentValue === TrendsAlertTypeA0.BUY ? 'circle' : 'circle'
                        });
                    }
                });
            }

            if (breakoutsData) {
                const breakoutMarkers: SeriesMarker<Time>[] = breakoutsData
                    ?.filter((breakoutDate) => {
                        return (
                            new Date(breakoutDate).getTime() / 1000 >= new Date(seriesData[0].time).getTime() / 1000 &&
                            new Date(breakoutDate).getTime() / 1000 <=
                                new Date(seriesData[seriesData.length - 1].time).getTime() / 1000
                        );
                    })
                    .map((breakoutDate) => ({
                        time: breakoutDate,
                        position: 'aboveBar',
                        color: '#1EB668',
                        shape: 'arrowUp',
                        text: 'BREAKOUT',
                        size: 1.5
                    }));

                markers.push(...breakoutMarkers);
            }

            const seriesMarkers = createSeriesMarkers(lineSeries);
            seriesMarkers.setMarkers(markers);

            const toolTip = tooltipRef.current;

            // update tooltip
            chart.subscribeCrosshairMove((param) => {
                if (
                    param.point === undefined ||
                    !param.time ||
                    param.point.x < 0 ||
                    param.point.x > (chartContainerRef?.current?.clientWidth ?? 0) ||
                    param.point.y < 0 ||
                    param.point.y > (chartContainerRef?.current?.clientHeight ?? 0)
                ) {
                    setTooltipData(null);
                } else {
                    const data = param.seriesData.get(lineSeries) as LineData;
                    const price = data?.value;
                    if (!price) {
                        return;
                    }
                    const hoveredDate = param.time as string;
                    const hoveredPrediction = predictionsData?.[hoveredDate];
                    setTooltipData({ price, time: hoveredDate, prediction: hoveredPrediction });
                    const shiftedCoordinate = param.point.x - 60;
                    const tooltipRect = tooltipRef.current?.getBoundingClientRect();
                    if (tooltipRect && toolTip) {
                        toolTip.style.left = shiftedCoordinate + 'px';
                        toolTip.style.top = '79px';
                    }
                }
            });

            const resizeObserver = new ResizeObserver((entries) => {
                const { width, height } = entries[0].contentRect;
                chart.applyOptions({ width, height });

                setTimeout(() => {
                    chart.timeScale().fitContent();
                    if (selectedRange !== 'ALL' && selectedRangeValue) {
                        chart.timeScale().setVisibleRange(selectedRangeValue);
                    }
                }, 0);
            });

            resizeObserver.observe(chartContainerRef.current);

            return () => {
                chart.remove();
                resizeObserver.disconnect();
            };
        }
    }, [predictionsData, priceData, stockData, breakoutsData, selectedRange, selectedRangeValue]);

    const onIntervalClickHandler = useCallback(
        (range: typeof selectedRange, amount?: number, unit?: moment.unitOfTime.DurationConstructor) => {
            if (amount && unit) {
                const lastScaleTime = moment().unix() as Time;
                const fromScaleTime = getDateBeforeEpoch(lastScaleTime as number, amount, unit);

                setSelectedRangeValue({ from: fromScaleTime, to: lastScaleTime });
                setSelectedRange(range);
            } else {
                setSelectedRange('ALL');
                setSelectedRangeValue(null);
            }
        },
        []
    );

    return (
        <div
            className={`${wrapperClassName} v-flex w-full h-full rounded-lg overflow-hidden relative bg-gray-900 data-landing:bg-transparent`}
            data-landing={isLanding || undefined}
        >
            {/*<ChartWrapper isLanding={isLanding} className={wrapperClassName}> */}
            {isLoading ? (
                <Spinner className="m-auto" />
            ) : (
                <>
                    <div
                        className={`${headerClassName} flex items-start justify-between w-full p-[25px] max-md:hidden`}
                        ref={subHeaderRef}
                    >
                        {/* <SubHeaderWrapper className={headerClassName} ref={subHeaderRef}> */}
                        <div className="v-flex font-rethink-sans">
                            {/* <TickerDataWrapper> */}
                            <div className="flex items-center gap-2">
                                {/* <TickerDataRow> */}
                                <span className="text-xl font-bold">{stockData.symbol}</span>
                                {/* <Typography variant="body1" sx={{ fontSize: '22px', fontWeight: '700' }}>
                                    {stockData.symbol}
                                </Typography> */}
                                <span className="text-sm text-gray-400">{stockData.name}</span>
                                {/* <Typography variant="body2">{stockData.name}</Typography> */}
                                {/* </TickerDataRow> */}
                            </div>
                            <div
                                className="flex items-center gap-2 group"
                                data-direction={(stockData?.percentChange ?? 0) > 0 ? 'up' : 'down'}
                            >
                                <span className="text-lg font-medium">
                                    $
                                    {(
                                        (stockData as ScreenerStockData).stockPriceCurrent ||
                                        (stockData as HomepageStockData)?.lastPrice
                                    )?.toFixed(2)}
                                </span>
                                {/* <Typography variant="body1" sx={{ fontSize: '18px', fontWeight: '500' }}>
                                    $
                                    {(
                                        (stockData as ScreenerStockData).stockPriceCurrent ||
                                        (stockData as HomepageStockData)?.lastPrice
                                    )?.toFixed(2)}
                                </Typography> */}
                                <span className="font-medium text-base text-price-group">
                                    {(stockData?.percentChange ?? 0) > 0 ? '+' : ''}
                                    {`${stockData?.percentChange as number}%`}
                                </span>
                                {/* <Typography
                                    variant="body1"
                                    fontWeight={500}
                                    sx={{
                                        color:
                                            (stockData?.percentChange ?? 0) > 0
                                                ? '#1EB668 !important'
                                                : '#FF2A2A !important'
                                    }}
                                >
                                    {(stockData?.percentChange ?? 0) > 0 ? '+' : ''}
                                    {`${stockData?.percentChange as number}%`}
                                </Typography> */}
                            </div>
                            {/* </TickerDataWrapper> */}
                        </div>
                        {headerAdornment}
                    </div>
                    {/* </SubHeaderWrapper> */}
                    <div
                        className="w-full h-full"
                        style={{
                            maxHeight: subHeaderRef.current
                                ? `calc(100% - ${subHeaderRef.current.clientHeight}px)`
                                : '100%',
                            minHeight: 'inherit'
                        }}
                        ref={chartContainerRef}
                    >
                        <div
                            className="w-fit absolute font-rethink-sans v-flex not-data-visible:hidden items-center p-3 box-border z-1000 pointer-events-none rounded-lg bg-gray-700"
                            ref={tooltipRef}
                            data-visible={!!tooltipData || undefined}
                        >
                            {/* <StyledTooltip ref={tooltipRef} visible={!!tooltipData}> */}
                            <span className="text-gray-400 font-medium">
                                {moment(tooltipData?.time).format('MMM DD, YYYY')}
                            </span>
                            {[TrendsAlertTypeA0.BUY, TrendsAlertTypeA0.BUY_MINUS, TrendsAlertTypeA0.EXIT].includes(
                                tooltipData?.prediction ?? 0
                            ) && (
                                <span
                                    className="pt-1 font-semibold text-price"
                                    data-direction={(tooltipData?.prediction ?? 0) > 0 ? 'up' : 'down'}
                                >
                                    {tooltipData?.prediction === TrendsAlertTypeA0.BUY
                                        ? 'BULLISH @'
                                        : tooltipData?.prediction === TrendsAlertTypeA0.BUY_MINUS
                                        ? 'HOLD @'
                                        : 'BEARISH @'}
                                </span>
                            )}
                            {/* {[TrendsAlertTypeA0.BUY, TrendsAlertTypeA0.BUY_MINUS, TrendsAlertTypeA0.EXIT].includes(
                                tooltipData?.prediction ?? 0
                            ) && (
                                <Typography
                                    variant="body1"
                                    pt={'4px'}
                                    fontWeight={600}
                                    color={(tooltipData?.prediction ?? 0) > 0 ? '#1EB668' : '#FF2A2A'}
                                >
                                    {tooltipData?.prediction === TrendsAlertTypeA0.BUY
                                        ? 'BULLISH @'
                                        : tooltipData?.prediction === TrendsAlertTypeA0.BUY_MINUS
                                        ? 'HOLD @'
                                        : 'BEARISH @'}
                                </Typography>
                            )} */}

                            <span className="pt-1.5 font-semibold">{`$ ${tooltipData?.price.toFixed(2)}`}</span>
                            {/* <Typography variant="body1" color={theme.palette.text.primary} pt={'6px'} fontWeight={600}>
                                {`$ ${tooltipData?.price.toFixed(2)}`}
                            </Typography> */}
                        </div>
                        {/* </StyledTooltip> */}
                    </div>
                </>
            )}
            {useDateRange && (
                <div className="flex flex-row-reverse items-center gap-2 py-1.5 px-3 max-md:justify-between">
                    {ranges.map(({ range, amount, unit }) => (
                        <span
                            key={range}
                            className="font-rethink-sans cursor-pointer transition-opacity hover:opacity-80 text-gray-400 data-selected:font-medium data-selected:text-white"
                            data-selected={range === selectedRange || undefined}
                            onClick={() => onIntervalClickHandler(range, amount, unit)}
                        >
                            {range}
                        </span>
                    ))}
                </div>
            )}
            {/* {useDateRange && (
                <RangeWrapper>
                    {ranges.map(({ range, amount, unit }) => (
                        <RangeItem
                            key={range}
                            selected={range === selectedRange}
                            variant="body1"
                            onClick={() => onIntervalClickHandler(range, amount, unit)}
                        >
                            {range}
                        </RangeItem>
                    ))}
                </RangeWrapper>
            )} */}
            {/* </ChartWrapper> */}
        </div>
    );
};
