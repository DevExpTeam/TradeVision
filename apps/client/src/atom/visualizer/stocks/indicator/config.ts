import { DeepPartial, LineStyleOptions, SeriesOptionsCommon } from 'lightweight-charts';

export const indicatorSeriesConfig = (hexColor: string | null): DeepPartial<LineStyleOptions & SeriesOptionsCommon> => {
    return {
        color: hexColor ? hexColor + '8C' : undefined,
        lineWidth: 2,
        priceScaleId: 'right',
        lastValueVisible: false,
        priceLineVisible: false,
        crosshairMarkerVisible: true
    };
};

export const STANDALONE_INDICATOR_HEIGHT = 68;

export function createIndicatorLegend(name: string) {
    const text = document.createElement('span');
    text.innerText = name;
    text.className = 'absolute top-3 left-3 font-semibold text-xs z-10';
    return text;
}

export const TrendsAiV3SessionHighlighter = (score?: number): string | undefined => {
    if (score === undefined) return;
    const map: { [key: string]: string } = {
        '-1': 'rgba(194, 0, 40, 0.2)',
        '1': 'rgba(45, 155, 58, 0.2)'
    };
    return map[score.toString()];
};

export const TrendsAiA0SessionHighlighter = (score?: number): string | undefined => {
    if (score === undefined) return;
    const map: { [key: string]: string } = {
        '1': 'rgba(45, 155, 58, 0.2)',
        '2': 'rgba(45, 155, 58, 0.2)'
    };
    return map[score.toString()];
};
