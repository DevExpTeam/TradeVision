import { atom } from 'jotai';
import { indicatorControllerEAtom } from '../indicator';
import { autoScaleListenerEAtom } from './chart';
import {
    drawingToolDataUpdaterEAtom,
    drawingToolEAtom,
    drawingToolInitEAtom,
    drawingToolParentObjectUpdaterEAtom
} from './drawing-tool';
import { queryInvalidatorEAtom } from './drawings';
import { hoverPriceCrosshairMoveSubEAtom } from './hover';
import {
    breakEvenPriceLineEAtom,
    chartPriceRangeChangedEAtom,
    currentPriceLineEAtom,
    dividendsPrimitiveInitEatom,
    earningsPrimitiveInitEAtom,
    seriesIncrementalUpdaterEAtom,
    whitespaceSeriesUpdaterEAtom
} from './series';

export const stockChartAggEAtom = atom((get) => {
    get(breakEvenPriceLineEAtom);
    get(currentPriceLineEAtom);
    get(indicatorControllerEAtom);
    get(seriesIncrementalUpdaterEAtom);
    get(hoverPriceCrosshairMoveSubEAtom);
    get(drawingToolInitEAtom);
    get(drawingToolEAtom);
    get(chartPriceRangeChangedEAtom);
    get(queryInvalidatorEAtom);
    get(drawingToolParentObjectUpdaterEAtom);
    get(drawingToolDataUpdaterEAtom);
    get(autoScaleListenerEAtom);
    get(dividendsPrimitiveInitEatom);
    get(earningsPrimitiveInitEAtom);
    get(whitespaceSeriesUpdaterEAtom);
});
