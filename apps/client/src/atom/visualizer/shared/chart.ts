import { atom } from 'jotai';
import { atomWithStorage } from 'jotai/utils';
import { IChartApi } from 'lightweight-charts';
import { DividendsPrimitive } from '../../../plugins/ChartDividendsPlugin';
import { EarningsPrimitive } from '../../../plugins/ChartEarningsPlugin';

/**
 * Layout
 */
export const chartRightMarginAtom = atom((get) => {
    const chart = get(stockChartApiAtom);
    if (!chart) return null;
    return chart.priceScale('right').width();
});
export const leftPanelContainerAtom = atom<HTMLDivElement | null>(null);
export const leftPanelDimensionAtom = atom<{ width: number; height: number }>({ width: 0, height: 0 });

/**
 * Stocks Chart
 */
export const earningsPrimitiveAtom = atom<EarningsPrimitive | null>(null);
export const dividendsPrimitiveAtom = atom<DividendsPrimitive | null>(null);
export const stockChartApiAtom = atom<IChartApi | null>(null);

export enum VisualizerViewType {
    OPTIONS = 'options',
    NEWS = 'news',
    WATCHLISTS = 'watchlists',
    CHART = 'chart'
}

export const visualizerViewTypeAtom = atomWithStorage<VisualizerViewType>(
    'visualizerViewType',
    VisualizerViewType.OPTIONS
);
