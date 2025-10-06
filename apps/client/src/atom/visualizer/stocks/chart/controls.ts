import {
    DEFAULT_TECHNICAL_INDICATOR_MAP,
    DrawingType,
    TechnicalIndicatorMap,
    TechnicalIndicatorType
} from '@optionswatch/common';
import { atom } from 'jotai';
import { drawingToolAtom, drawingTypeAtom } from '../effect/drawing-tool';

export const _indicatorSwitchAtom = atom<TechnicalIndicatorMap>(DEFAULT_TECHNICAL_INDICATOR_MAP);
export const indicatorSwitchAtom = atom(
    (get) => get(_indicatorSwitchAtom),
    (_get, set, update: TechnicalIndicatorType) => {
        const existingConfig = _get(_indicatorSwitchAtom);
        const newConfig = { ...existingConfig };
        if (
            update === TechnicalIndicatorType.GEX &&
            !newConfig[TechnicalIndicatorType.GEX] &&
            newConfig[TechnicalIndicatorType.SUPPORT_HISTORY]
        ) {
            newConfig[TechnicalIndicatorType.SUPPORT_HISTORY] = false;
        }
        if (
            update === TechnicalIndicatorType.SUPPORT_HISTORY &&
            !newConfig[TechnicalIndicatorType.SUPPORT_HISTORY] &&
            newConfig[TechnicalIndicatorType.GEX]
        ) {
            newConfig[TechnicalIndicatorType.GEX] = false;
        }
        if (newConfig[TechnicalIndicatorType.SUPPORT_HISTORY] && newConfig[TechnicalIndicatorType.GEX]) {
            newConfig[TechnicalIndicatorType.SUPPORT_HISTORY] = false;
        }

        set(_indicatorSwitchAtom, {
            ...newConfig,
            [update]: !newConfig[update]
        });
    }
);

export const drawingSwitchAtom = atom(
    (get) => get(drawingTypeAtom),
    (_get, set, update: DrawingType | null) => {
        const existingDrawing = _get(drawingTypeAtom);
        const newDrawing = existingDrawing === update ? null : update;
        set(drawingTypeAtom, newDrawing);
        if (newDrawing == null) {
            _get(drawingToolAtom)?.cancelDrawing();
        } else {
            _get(drawingToolAtom)?.startDrawing(newDrawing);
        }
    }
);
