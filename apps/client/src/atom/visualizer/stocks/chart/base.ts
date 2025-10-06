import { StockEventForChart } from '@optionswatch/common';
import { atom } from 'jotai';
import { IRange, Time } from 'lightweight-charts';
import { DividendsEntity } from '../../../../../../../libs/entities/src';
import { leftPanelDimensionAtom } from '../../shared/chart';
import { axisDimensionAtom } from '../../strike-axis';

export type VisiblePriceRangeType = {
    maxVisiblePrice: number;
    minVisiblePrice: number;
    maxVisibleSeriesPrice?: number;
    minVisibleSeriesPrice?: number;
};

export const stockChartWrapperAtom = atom<HTMLDivElement | null>(null);

export const stockChartContainerAtom = atom<HTMLDivElement | null>(null);
export const stockChartSelectedEventAtom = atom<{ stockEvent: StockEventForChart; xCoord: number } | null>(null);
export const stockChartSelectedDividendsEventAtom = atom<{
    stockEvent: DividendsEntity;
    xCoord: number;
} | null>(null);
export const selectedRangeAtom = atom<IRange<Time> | null>(null);

export const visiblePriceRangeAtom = atom<{ maxVisiblePrice: number; minVisiblePrice: number } | undefined>();

export const stockChartDimensionAtom = atom<{ width?: number; height?: number }>((get) => {
    const leftPanelDimension = get(leftPanelDimensionAtom);
    const { width: lWidth, height: lHeight } = leftPanelDimension;
    const { width: axisWidth } = get(axisDimensionAtom);
    if (!lWidth || !lHeight) {
        return {};
    }
    return {
        width: lWidth,
        height: lHeight
    };
});
