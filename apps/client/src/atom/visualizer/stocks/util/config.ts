import {
    CandlestickStyleOptions,
    CrosshairOptions,
    DeepPartial,
    HistogramStyleOptions,
    OhlcData,
    SeriesOptionsCommon,
    TimeChartOptions,
    UTCTimestamp
} from 'lightweight-charts';
import { TailwindColorRecord } from '../../../global/theme';

export const VOLUME_PRICE_SCALE_ID = 'volume';

export const volumeSeriesConfig: DeepPartial<HistogramStyleOptions & SeriesOptionsCommon> = {
    priceFormat: { type: 'volume' },
    priceScaleId: VOLUME_PRICE_SCALE_ID,
    priceLineVisible: false,
    lastValueVisible: false
};

export const priceSeriesConfig = (args: {
    twColors: TailwindColorRecord;
}): DeepPartial<CandlestickStyleOptions & SeriesOptionsCommon> => {
    const { twColors } = args;
    return {
        upColor: twColors['--color-palette-green-400'],
        downColor: twColors['--color-palette-red-400'],
        borderVisible: false,
        wickUpColor: twColors['--color-palette-green-400'],
        wickDownColor: twColors['--color-palette-red-400'],
        priceLineVisible: false,
        lastValueVisible: false,
        priceScaleId: 'right'
    };
};

// export const indicatorSeriesConfig = (hexColor: string | null): DeepPartial<LineStyleOptions & SeriesOptionsCommon> => {
//     return {
//         color: hexColor ? hexColor + '8C' : undefined,
//         lineWidth: 2,
//         priceScaleId: 'right',
//         lastValueVisible: false,
//         priceLineVisible: false,
//         crosshairMarkerVisible: true
//     };
// };

export const lightWeightChartConfig = (args: {
    width: number;
    height: number;
    horizCrosshair?: boolean;
    twColors: TailwindColorRecord;
}): DeepPartial<TimeChartOptions> => {
    const { width, height, twColors } = args;
    const crosshairSetting: DeepPartial<CrosshairOptions> = args.horizCrosshair
        ? {
              mode: 0,
              horzLine: {
                  visible: true,
                  labelVisible: true,
                  color: twColors['--color-palette-gray-500'],
                  labelBackgroundColor: twColors['--color-palette-gray-600'],
                  style: 3,
                  width: 1
              },
              vertLine: {
                  visible: true,
                  labelVisible: true,
                  color: twColors['--color-palette-gray-500'],
                  labelBackgroundColor: twColors['--color-palette-gray-600']
              }
          }
        : {
              mode: 0,
              horzLine: {
                  visible: false,
                  labelVisible: false
              },
              vertLine: {
                  visible: true,
                  labelVisible: true,
                  color: twColors['--color-palette-gray-500']
              }
          };
    return {
        layout: {
            fontFamily:
                'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif, Apple Color Emoji, Segoe UI Emoji, Segoe UI Symbol',
            textColor: twColors['--color-palette-gray-500'],
            background: { color: twColors['--color-palette-black'] },
            fontSize: 13,
            panes: {
                separatorColor: twColors['--color-palette-gray-800']
            }
        },
        handleScale: {
            axisPressedMouseMove: {
                time: true,
                price: true
            },
            axisDoubleClickReset: true,
            mouseWheel: true,
            pinch: true
        },
        autoSize: true,
        width: width,
        height: height,
        crosshair: crosshairSetting,
        grid: {
            horzLines: {
                visible: true,
                color: twColors['--color-palette-gray-700']
            },
            vertLines: {
                visible: false,
                color: twColors['--color-palette-gray-700']
            }
        },
        handleScroll: { vertTouchDrag: true, mouseWheel: false, pressedMouseMove: true },
        rightPriceScale: {
            autoScale: true,
            visible: true,
            textColor: twColors['--color-palette-gray-500'],
            borderVisible: false,
            minimumWidth: 70,
            scaleMargins: {
                top: 0.07,
                bottom: 0.07
            }
        },
        leftPriceScale: {
            visible: false,
            borderVisible: false,
            scaleMargins: {
                top: 0,
                bottom: 0
            }
        },
        timeScale: {
            allowBoldLabels: false,
            visible: true,
            borderColor: twColors['--color-palette-gray-500'],
            borderVisible: false,
            fixRightEdge: false,
            fixLeftEdge: false,
            timeVisible: true,
            secondsVisible: false,
            rightOffset: 12
        }
    };
};

export interface TimeSeriesData extends OhlcData<UTCTimestamp> {
    volume?: number;
}
