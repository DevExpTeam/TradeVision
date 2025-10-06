import { StockChartHoveredInfo } from '@optionswatch/common';
import { atom } from 'jotai';

export const stockChartTimeHoveredAtom = atom<StockChartHoveredInfo>({
    date: undefined,
    selectedDateStockPrice: undefined,
    selectedDateStockVolume: undefined,
    selectedDateStockVolumeColor: undefined,
    selectedDateDirectionColor: undefined,
    isEarningsEvent: undefined,
    isFutureEvent: undefined,
    isUp: false
});

// export const stockChartStrikeHoveredAtom = atom<number | undefined>(undefined);

// export const stockChartIsHoveredAtom = atom(true);
