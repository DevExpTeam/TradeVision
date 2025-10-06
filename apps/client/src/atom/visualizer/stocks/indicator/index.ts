import { RSI, SMA } from '@debut/indicators';
import { TechnicalIndicatorType } from '@optionswatch/common';
import { Atom } from 'jotai';
import { atomEffect } from 'jotai-effect';
import { indicatorSwitchAtom } from '../chart';
import { Indicator } from './base';
import { indicatorSeriesConfig } from './config';
import { lineIndicatorAtom, standaloneLineIndicatorAtom } from './generic';
import {
    bbIndicatorAtom,
    breakoutIndicatorAtom,
    gexIndicatorAtom,
    mrsiIndicatorAtom,
    supportHistoryIndicatorAtom,
    trendsAIIndicatorAtom
} from './indicators';

export const indicatorAtoms: { [key in TechnicalIndicatorType]: Atom<Indicator<unknown>> } = {
    [TechnicalIndicatorType.SMA_20]: lineIndicatorAtom(() => new SMA(20), indicatorSeriesConfig('#6091C9')),
    [TechnicalIndicatorType.SMA_50]: lineIndicatorAtom(() => new SMA(50), indicatorSeriesConfig('#D0C566')),
    [TechnicalIndicatorType.SMA_150]: lineIndicatorAtom(() => new SMA(150), indicatorSeriesConfig('#C15FD0')),
    [TechnicalIndicatorType.SMA_200]: lineIndicatorAtom(() => new SMA(200), indicatorSeriesConfig('#D38C6A')),
    [TechnicalIndicatorType.BB]: bbIndicatorAtom,
    [TechnicalIndicatorType.RSI]: standaloneLineIndicatorAtom(() => new RSI(15), indicatorSeriesConfig('#C06341')),
    [TechnicalIndicatorType.BREAKOUT]: breakoutIndicatorAtom,
    [TechnicalIndicatorType.GEX]: gexIndicatorAtom,
    [TechnicalIndicatorType.TREND]: trendsAIIndicatorAtom,
    [TechnicalIndicatorType.MRSI]: mrsiIndicatorAtom,
    [TechnicalIndicatorType.SUPPORT_HISTORY]: supportHistoryIndicatorAtom
};

export const indicatorControllerEAtom = atomEffect((get, set) => {
    const indicatorMap = get(indicatorSwitchAtom);

    for (const [name, enabled] of Object.entries(indicatorMap)) {
        const indicatorAtom = indicatorAtoms[name as TechnicalIndicatorType];
        const indicator = get(indicatorAtom);

        if (enabled) indicator.on();
        else indicator.off();
    }
});
