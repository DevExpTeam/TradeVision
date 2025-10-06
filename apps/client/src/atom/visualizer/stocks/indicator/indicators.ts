import { BollingerBands } from '@debut/indicators';
import { trendsAiVersionAtom } from '@optionswatch/client/atom/screener';
import { BBPrimitive } from '@optionswatch/client/plugins/ChartBBPlugin';
import { TrendScorePrimitive } from '@optionswatch/client/plugins/session-highlighting';
import {
    LightWeightChartTime,
    StockChartInterval,
    StockChartRecord,
    TrendsAiVersion,
    TrendsAlertTypeA0
} from '@optionswatch/common';
import { TrendScore, isBetween, unixS } from '@optionswatch/utils';
import {
    CreatePriceLineOptions,
    LineData,
    LineSeries,
    MouseEventParams,
    SeriesMarker,
    Time,
    createSeriesMarkers
} from 'lightweight-charts';
import moment from 'moment';
import {
    breakoutsQAtom,
    gexQAtom,
    intervalAtom,
    spyBarDataQAtom,
    supportHistoryQAtom,
    trendsPredictionsQAtom
} from '../../shared';
import { stockBarDataWSQAtom } from '../data';
import { atomIndicator } from './base';
import {
    STANDALONE_INDICATOR_HEIGHT,
    TrendsAiA0SessionHighlighter,
    TrendsAiV3SessionHighlighter,
    createIndicatorLegend,
    indicatorSeriesConfig
} from './config';
import { tailwindColorsAtom } from '../../../global/theme';

export const bbIndicatorAtom = atomIndicator((get) => {
    const bb = new BollingerBands(20);
    const twColors = get(tailwindColorsAtom);
    const config = indicatorSeriesConfig(twColors['--color-palette-indicator-bb-20']);
    return {
        next: (bar) => {
            const nextPoint = bb.nextValue(bar.close);
            return {
                lower: { time: bar.time, value: nextPoint?.lower },
                upper: { time: bar.time, value: nextPoint?.upper }
            };
        },
        moment: (bar) => {
            const nextPoint = bb.momentValue(bar.close);
            return {
                lower: { time: bar.time, value: nextPoint?.lower },
                upper: { time: bar.time, value: nextPoint?.upper }
            };
        },
        toggle: ({ chart, data }) => {
            const upperBand = data.map((d) => d.upper);
            const lowerBand = data.map((d) => d.lower);

            const upperLine = chart.addSeries(LineSeries, config);
            const lowerLine = chart.addSeries(LineSeries, config);
            upperLine.setData(upperBand);
            lowerLine.setData(lowerBand);

            const bbPrimitive = new BBPrimitive(chart, upperLine, upperBand, lowerBand);
            upperLine.attachPrimitive(bbPrimitive);

            return {
                toggleOff: () => {
                    chart.removeSeries(upperLine);
                    chart.removeSeries(lowerLine);
                },
                // TODO - need a way to update the actual primitive here
                // primitive.bb.update(newValueLower, nextValueUpper);
                nextWhileOn: (data) => {
                    upperLine.update(data.upper);
                    lowerLine.update(data.lower);
                }
            };
        }
    };
});

export const breakoutIndicatorAtom = atomIndicator((get) => {
    const { data } = get(breakoutsQAtom);
    const twColors = get(tailwindColorsAtom);
    return {
        compute: (seriesData) => {
            const startTime = seriesData[0].time as number;
            const endTime = seriesData[seriesData.length - 1].time as number;

            const filteredBreakouts = data!.breakout_dates?.filter((date) =>
                isBetween(unixS(date), startTime, endTime)
            );

            return filteredBreakouts?.map((date) => ({
                time: unixS(date) as Time,
                text: 'BREAKOUT',
                position: 'aboveBar',
                color: twColors['--color-palette-indicator-breakout'],
                shape: 'arrowUp',
                size: 1.5
            })) as SeriesMarker<Time>[];
        },
        toggle: ({ series, data }) => {
            const markers = createSeriesMarkers(series, data);
            return () => markers.detach();
        },
        enabled: !!data
    };
});

export const gexIndicatorAtom = atomIndicator((get) => {
    const { data: gex } = get(gexQAtom);

    const twColors = get(tailwindColorsAtom);

    return {
        compute: () => {
            const { putWall, callWall } = gex!;

            return [
                putWall
                    ? {
                          price: putWall,
                          color: twColors['--color-palette-green-500'],
                          title: 'Support',
                          lineWidth: 2,
                          lineStyle: 0,
                          axisLabelVisible: true
                      }
                    : undefined,
                callWall
                    ? {
                          price: callWall,
                          color: twColors['--color-palette-red-500'],
                          title: 'Resistance',
                          lineWidth: 2,
                          lineStyle: 0,
                          axisLabelVisible: true
                      }
                    : undefined
            ];
        },
        toggle: ({ series, data }) => {
            const supportLine = data[0] ? series.createPriceLine(data[0] as CreatePriceLineOptions) : undefined;
            const resistanceLine = data[1] ? series.createPriceLine(data[1] as CreatePriceLineOptions) : undefined;
            return () => {
                if (supportLine) series.removePriceLine(supportLine);
                if (resistanceLine) series.removePriceLine(resistanceLine);
            };
        },
        enabled: !!gex
    };
});

export const trendsAIIndicatorAtom = atomIndicator((get) => {
    const version = get(trendsAiVersionAtom);
    const { data } = get(trendsPredictionsQAtom);
    const interval = get(intervalAtom);
    const twColors = get(tailwindColorsAtom);
    const predictionMap = data?.data;
    return {
        compute: (data) => {
            const predictions = Object.entries(predictionMap!)
                .map(([time, value]) => ({ time: moment.utc(time).startOf('day').unix(), value }))
                .toSorted((a, b) => a.time - b.time);

            let previousScore: number | undefined = undefined;

            const finalData: { prediction: { time: number; value: number }; marker?: SeriesMarker<Time> }[] = [];

            for (const prediction of predictions) {
                if (
                    version === TrendsAiVersion.A0 &&
                    prediction.value !== previousScore &&
                    [TrendsAlertTypeA0.BUY, TrendsAlertTypeA0.EXIT].includes(prediction.value as TrendsAlertTypeA0)
                ) {
                    previousScore = prediction.value;

                    const isBuy = prediction.value === TrendsAlertTypeA0.BUY;
                    const bar = data.find((row) => row.time === prediction.time);

                    finalData.push({
                        prediction,
                        marker: {
                            time: prediction.time as Time,
                            text: isBuy ? `${bar?.close}` : `${bar?.close}`,
                            shape: isBuy ? 'arrowUp' : 'arrowDown',
                            color: isBuy
                                ? twColors['--color-palette-indicator-trend']
                                : twColors['--color-palette-indicator-trend-negative'],
                            position: isBuy ? 'aboveBar' : 'belowBar'
                        }
                    });
                } else {
                    finalData.push({ prediction });
                }
            }

            return finalData;
        },
        toggle: ({ series, data }) => {
            const primitiveData = data.map((row) => ({
                time: row.prediction.time as Time,
                value: row.prediction.value
            }));
            if (version == TrendsAiVersion.V3) {
                const trendScorePrimitive = new TrendScorePrimitive(primitiveData, TrendsAiV3SessionHighlighter);
                series.attachPrimitive(trendScorePrimitive);
                return () => series.detachPrimitive(trendScorePrimitive);
            } else {
                const trendScorePrimitive = new TrendScorePrimitive(primitiveData, TrendsAiA0SessionHighlighter);
                series.attachPrimitive(trendScorePrimitive);
                const markerPrimitive = createSeriesMarkers(
                    series,
                    data.map((row) => row.marker).filter((d) => d !== undefined) as SeriesMarker<Time>[]
                );
                return () => {
                    series.detachPrimitive(trendScorePrimitive);
                    markerPrimitive.detach();
                };
            }
        },
        enabled: !!predictionMap && interval == StockChartInterval.ONE_DAY
    };
});

export const mrsiIndicatorAtom = atomIndicator((get) => {
    const { data: stockData } = get(stockBarDataWSQAtom);
    const { data: spyDaily } = get(spyBarDataQAtom);
    const interval = get(intervalAtom);

    const twColors = get(tailwindColorsAtom);
    const config = indicatorSeriesConfig(twColors['--color-palette-indicator-mrsi']);

    const spyDailyTyped = spyDaily?.map((bar) => ({
        ...bar,
        time: bar.time as unknown as LightWeightChartTime // TODO these are not typed correctly
    }));

    return {
        compute: () => {
            const trendScore = new TrendScore({
                priceSeries: stockData! as unknown as StockChartRecord[], // TODO not typed correctly
                referencePriceSeries: spyDailyTyped!
            });

            const mrsiSeries = trendScore.band5(interval);

            return stockData!
                .map((record) => ({
                    time: record.time,
                    // TODO again, not typed correctly
                    value:
                        mrsiSeries.find(
                            (mrsiRecord) => (mrsiRecord.time as unknown as number) === (record.time as number)
                        )?.value ?? Number.NaN
                }))
                .filter((bar) => !Number.isNaN(bar.value)) as unknown as LineData<Time>[];
        },
        toggle: ({ chart, data }) => {
            const line = chart.addSeries(LineSeries, config, 1);
            chart.panes()[1].setHeight(STANDALONE_INDICATOR_HEIGHT);

            const span = createIndicatorLegend('MRSI');

            setTimeout(() => {
                const div = chart.panes()[1].getHTMLElement();
                const innerPane = div.children[1];
                innerPane.appendChild(span);
            }, 100);

            line.setData(data as LineData<Time>[]);

            return () => {
                span.remove();
                chart.removeSeries(line);
            };
        },
        enabled: !!stockData && !!spyDaily
    };
});

export const supportHistoryIndicatorAtom = atomIndicator((get) => {
    const { data } = get(supportHistoryQAtom);
    const twColors = get(tailwindColorsAtom);
    const config = indicatorSeriesConfig(null);

    return {
        compute: (stockData) => {
            const supportData = data?.map((d) => {
                return {
                    time: (new Date(d.date).getTime() / 1000) as Time,
                    value: d.pws
                };
            });
            const resistanceData = data?.map((d) => ({
                time: (new Date(d.date).getTime() / 1000) as Time,
                value: d.cws
            }));

            return [supportData, resistanceData];
        },

        toggle: ({ chart, series, data }) => {
            const [support, resistance] = [data[0], data[1]];

            const hasSupportData = !!(support?.length && resistance?.length);

            if (!hasSupportData) return;

            const supportLine = chart.addSeries(LineSeries, {
                ...config,
                color: twColors['--color-palette-green-500'],
                lastValueVisible: false,
                priceLineVisible: false
            });
            const resistanceLine = chart.addSeries(LineSeries, {
                ...config,
                color: twColors['--color-palette-red-500'],
                lastValueVisible: false,
                priceLineVisible: false
            });

            const supportPriceLine = hasSupportData
                ? series.createPriceLine({
                      price: 0,
                      color: twColors['--color-palette-green-500'],
                      lineWidth: 1,
                      lineStyle: 2,
                      axisLabelVisible: true,
                      title: 'Support'
                  })
                : undefined;

            const resistancePriceLine = hasSupportData
                ? series.createPriceLine({
                      price: 0,
                      color: twColors['--color-palette-red-500'],
                      lineWidth: 1,
                      lineStyle: 2,
                      axisLabelVisible: true,
                      title: 'Resistance'
                  })
                : undefined;

            const updatePriceLines = (time) => {
                if (!hasSupportData) return;

                let supportValue: number | undefined;
                let resistanceValue: number | undefined;

                if (!time) {
                    supportValue = support[support.length - 1]?.value; // display last support value
                    resistanceValue = resistance[resistance.length - 1]?.value; // display last resistance value
                } else {
                    supportValue =
                        support.find((d) => d.time === time)?.value ??
                        (time < support[0].time ? support[0].value : support[support.length - 1].value); // display first/last support value if hovered time is before before/after first/last support
                    resistanceValue =
                        resistance.find((d) => d.time === time)?.value ??
                        (time < resistance[0].time ? resistance[0].value : resistance[resistance.length - 1].value); // display first/last resistance value if hovered time is before before/after first/last resistance
                }

                if (supportValue && !isNaN(supportValue)) {
                    supportPriceLine?.applyOptions({
                        price: supportValue,
                        axisLabelVisible: true
                    });
                }

                if (resistanceValue && !isNaN(resistanceValue)) {
                    resistancePriceLine?.applyOptions({
                        price: resistanceValue,
                        axisLabelVisible: true
                    });
                }
            };

            const handleCrosshairMove = (param: MouseEventParams) => {
                if (param.time) updatePriceLines(param.time);
            };

            chart.subscribeCrosshairMove(handleCrosshairMove);

            updatePriceLines(undefined); // to create initial lines

            supportLine.setData(support);
            resistanceLine.setData(resistance);

            return () => {
                chart.unsubscribeCrosshairMove(handleCrosshairMove);
                if (supportLine) chart.removeSeries(supportLine);
                if (resistanceLine) chart.removeSeries(resistanceLine);
                if (supportPriceLine) series.removePriceLine(supportPriceLine);
                if (resistancePriceLine) series.removePriceLine(resistancePriceLine);
            };
        },
        enabled: !!data
    };
});
