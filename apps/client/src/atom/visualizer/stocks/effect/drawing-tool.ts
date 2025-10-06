import { atom } from 'jotai';
import { atomEffect } from 'jotai-effect';
import { IChartApi, ISeriesApi, MouseEventParams, SeriesType } from 'lightweight-charts';
import { screenerRowAtom, stockChartApiAtom } from '../../shared';

import { DrawingJSON, DrawingType } from '@optionswatch/common';
import { PrimitiveDrawing } from '../../../../plugins/drawing/abstract/primitive-drawing';
import { Box } from '../../../../plugins/drawing/box/box';
import { HorizontalLine } from '../../../../plugins/drawing/horizontal-line/horizontal-line';
import { TextBox } from '../../../../plugins/drawing/text-box/textbox';
import { TrendLine } from '../../../../plugins/drawing/trend-line/trend-line';
import { VerticalLine } from '../../../../plugins/drawing/vertical-line/vertical-line';

import { Measure } from '@optionswatch/client/plugins/drawing/measure/measure';
import { Point } from '../../../../plugins/drawing/data-source';
import { isMobileAtom } from '../../../global';
import { drawingSwitchAtom, stockChartContainerAtom } from '../chart';
import { getCurrentDrawingListQAtom, updateCurrentDrawingListMAtom } from './drawings';
import { priceSeriesAtom } from './series';

type DrawingClassMap = { [key in DrawingType]: new (...args: any[]) => PrimitiveDrawing };
const drawingClassMap: DrawingClassMap = {
    HorizontalLine: HorizontalLine,
    TrendLine: TrendLine,
    Box: Box,
    VerticalLine: VerticalLine,
    TextBox: TextBox,
    Measure: Measure
};

type drawingsMap = { [key: string]: PrimitiveDrawing };

class DrawingTool {
    private chart: IChartApi | undefined;
    private series: ISeriesApi<SeriesType> | undefined;
    private drawings: drawingsMap = {};
    private drawingType: DrawingType | null = null;
    // private drawingClass: (new (...args: any[]) => PrimitiveDrawing) | null = null;
    private activeDrawing: PrimitiveDrawing | null = null;
    private drawingChangeCallback: Function | null = null;
    private finishDrawingCallback: Function | null = null;
    private chartContainer: HTMLDivElement | undefined;
    private onHoverHandler: (drawing: PrimitiveDrawing) => void;
    private onHoverEndHandler: () => void;

    constructor() {
        document.addEventListener('keydown', this._keyPressHandler);
    }

    subscribeChange(drawingChangeCallback: Function) {
        this.drawingChangeCallback = drawingChangeCallback;
    }

    unsubscribeChange() {
        this.drawingChangeCallback = null;
    }

    subscribeFinishDrawing(finishDrawingCallback: Function) {
        this.finishDrawingCallback = finishDrawingCallback;
    }

    unsubscribeFinishDrawing() {
        this.finishDrawingCallback = null;
    }

    cleanup() {
        for (const drawing of Object.values(this.drawings)) {
            drawing.detach();
        }
        this.chart?.unsubscribeCrosshairMove(this._mouseMoveHandler);
        this.chart?.unsubscribeClick(this._clickHandler);
        document.removeEventListener('keydown', this._keyPressHandler);
    }

    startDrawing(type: DrawingType) {
        this.drawingType = type;
        document.addEventListener('mousedown', this._clickAwayHandler);
    }

    cancelDrawing() {
        if (!this.drawingType) return;
        this.activeDrawing?.detach();
        this.stopDrawing();
    }

    fireDrawingChangedCallback() {
        this.onDrawingChange();
    }

    private finishDrawing() {
        this.activeDrawing?.runChangeHandler();
        this.stopDrawing();
    }

    private stopDrawing() {
        if (this.activeDrawing instanceof Measure) {
            const measure = this.activeDrawing;
            this.chartContainer?.addEventListener('mousedown', function clearMeasure() {
                measure.detach();
                document.removeEventListener('mousedown', clearMeasure);
            });
        }

        this.activeDrawing = null;
        this.drawingType = null;
        document.removeEventListener('mousedown', this._clickAwayHandler);
        if (this.finishDrawingCallback) this.finishDrawingCallback();
    }

    importDrawings(drawingJSONList: DrawingJSON[]) {
        const existingIds = new Set(Object.keys(this.drawings));

        // Remove drawings that are no longer in the list
        for (const id of existingIds) {
            if (!drawingJSONList.find((d) => d.id === id)) {
                this.drawings[id].detach();
                delete this.drawings[id];
            }
        }

        // Update or create drawings
        for (const d of drawingJSONList) {
            if (d.id in this.drawings) {
                // Update existing drawing
                const drawing = this.drawings[d.id];
                drawing.updatePoints(...(d.points as Point[]));
                drawing.applyOptions(d.options);
            } else {
                // Create new drawing
                const drawingClass = drawingClassMap[d.type as DrawingType];
                const drawing = new drawingClass({ time: 0, logical: 0, price: 0 });
                drawing.addID(d.id);
                drawing.updatePoints(...(d.points as Point[]));
                drawing.applyOptions(d.options);
                drawing.subscribeChange(this.onDrawingChange);
                drawing.subscribeHover(() => this.onHoverHandler(drawing));
                drawing.subscribeHoverEnd(this.onHoverEndHandler);
                this.drawings[d.id] = drawing;
                this.series?.attachPrimitive(this.drawings[d.id]);
            }
        }
    }

    deleteDrawing(d: PrimitiveDrawing) {
        d.detach();
        delete this.drawings[d.id];
        this.onDrawingChange();
    }

    deleteAllDrawings() {
        for (const d of Object.values(this.drawings)) d.detach();
        this.drawings = {};
        this.onDrawingChange();
        if (this.finishDrawingCallback) this.finishDrawingCallback();
    }

    private _mouseMoveHandler = (param: MouseEventParams) => {
        if (!param || !this.series) return;

        for (const t of Object.values(this.drawings)) t._handleHoverInteraction(param);
        if (!this.activeDrawing) return;

        const point = PrimitiveDrawing._eventToPoint(param, this.series);
        if (!point) return;
        this.activeDrawing.updatePoints(null, point);
    };

    _clickHandler = (param: MouseEventParams) => {
        if (!this.drawingType || !this.series) return;

        const point = PrimitiveDrawing._eventToPoint(param, this.series);
        if (!point) return;

        if (this.activeDrawing === null) {
            if (this.drawingType == null) return;
            const drawingClass = drawingClassMap[this.drawingType];
            const drawing = new drawingClass(point);
            drawing.subscribeHover(() => this.onHoverHandler(drawing));
            drawing.subscribeHoverEnd(this.onHoverEndHandler);
            drawing.generateID();
            drawing.subscribeChange(this.onDrawingChange);
            this.series.attachPrimitive(drawing);
            this.activeDrawing = drawing;

            if (this.activeDrawing._isSingleClickDrawingType) {
                this._clickHandler(param);
            }
        } else {
            if (!(this.activeDrawing instanceof Measure)) {
                this.drawings[this.activeDrawing.id] = this.activeDrawing;
            }
            this.finishDrawing();
        }
    };

    private _clickAwayHandler = (ev: MouseEvent) => {
        if (this.drawingType && !this.chartContainer?.contains(ev.target as Node)) {
            this.cancelDrawing();
        }
    };

    private _keyPressHandler = (ev: KeyboardEvent) => {
        if (this.drawingType && ev.key == 'Escape') {
            ev.stopPropagation();
            this.cancelDrawing();
        } else if ((ev.key == 'Delete' || ev.key == 'Backspace') && !this.drawingType) {
            //
            //
            //
            //
            //
            //
            //
            // TODO this probably needs to be in an atom most of the global handling stuff that is for all drawings
            //
            //
            //
            //
            //
            //
            //
            //
            //
            // const hoveredObject = PrimitiveDrawing.hoveredObject;
            // if (!hoveredObject) return;
            // ev.stopPropagation();
            // this.deleteDrawing(hoveredObject);

            if (this.onHoverEndHandler) this.onHoverEndHandler();
            // PrimitiveDrawing.hoveredObject = null;
            // todo this may cause problems
            // //
            //
            //
            //
            //
            //
            // PrimitiveDrawing.lastHoveredObject = null;
        }
    };

    private onDrawingChange = () => {
        const drawingJSONList: DrawingJSON[] = [];
        for (const drawing of Object.values(this.drawings)) {
            drawingJSONList.push(drawing.exportToJSON());
        }
        if (this.drawingChangeCallback) this.drawingChangeCallback(drawingJSONList);
    };

    updateParentObjects(chartContainer: HTMLDivElement, chart: IChartApi, series: ISeriesApi<SeriesType>) {
        this.chartContainer = chartContainer;
        if (chart != this.chart) {
            chart.subscribeCrosshairMove(this._mouseMoveHandler);
            chart.subscribeClick(this._clickHandler);
            this.chart = chart;
        }
        if (series != this.series) {
            for (const drawing of Object.values(this.drawings)) {
                drawing.detach();
                series.attachPrimitive(drawing);
            }
            this.series = series;
        }
    }

    subscribeHover(handler: (drawing: PrimitiveDrawing) => void) {
        this.onHoverHandler = handler;
    }

    subscribeHoverEnd(handler: () => void) {
        this.onHoverEndHandler = handler;
    }
}

export const drawingTypeAtom = atom<DrawingType | null>(null);
export const drawingToolAtom = atom<DrawingTool | null>(null);

// type ChartDrawingStorage = { [key: string]: DrawingJSON[] };

export const drawingToolParentObjectUpdaterEAtom = atomEffect((get, set) => {
    const chartApi = get(stockChartApiAtom);
    const chartContainer = get(stockChartContainerAtom);
    const priceSeries = get(priceSeriesAtom);

    const drawingTool = get(drawingToolAtom);

    if (!chartApi || !chartContainer || !priceSeries || !drawingTool) return;
    drawingTool.updateParentObjects(chartContainer, chartApi, priceSeries);

    // shift click to start measuring logic
    let shiftDown = false;
    const handleChartClick = (param) => {
        if (shiftDown) {
            set(drawingSwitchAtom, DrawingType.Measure);
            drawingTool._clickHandler(param);
        }
    };

    const handleKeyDown = (e) => {
        shiftDown = e.key == 'Shift';
    };

    const handleKeyUp = (e) => {
        if (e.key == 'Shift') shiftDown = false;
    };

    chartApi.subscribeClick(handleChartClick);
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);
    return () => {
        chartApi.unsubscribeClick(handleChartClick);
        document.removeEventListener('keydown', handleKeyDown);
        document.removeEventListener('keyup', handleKeyUp);
    };
});

export const drawingToolDataUpdaterEAtom = atomEffect((get, set) => {
    const { data, isSuccess, isLoading, isPending } = get(getCurrentDrawingListQAtom);
    if (isLoading) return;

    get(drawingToolAtom)?.importDrawings(data || []);
});

export const hoveredDrawingAtom = atom<{ current: PrimitiveDrawing | null; last: PrimitiveDrawing | null }>({
    current: null,
    last: null
});

export const drawingToolInitEAtom = atomEffect((get, set) => {
    const isMobile = get(isMobileAtom);
    const ticker = get(screenerRowAtom)?.id;
    if (isMobile || !ticker) return;

    const drawingTool = new DrawingTool();

    drawingTool.subscribeHover((drawing) => set(hoveredDrawingAtom, { current: drawing, last: drawing }));
    drawingTool.subscribeHoverEnd(() => set(hoveredDrawingAtom, (prev) => ({ ...prev, current: null })));

    set(drawingToolAtom, drawingTool);

    return () => {
        get(drawingToolAtom)?.cleanup();
    };
});

export const drawingToolEAtom = atomEffect((get, set) => {
    const drawingTool = get(drawingToolAtom);
    if (!drawingTool) return;

    const _drawingChangeHandler = (drawingsList: DrawingJSON[]) => {
        const { mutate: updateDrawingList } = get(updateCurrentDrawingListMAtom);
        updateDrawingList(drawingsList);
    };
    const _finishDrawingHandler = () => set(drawingSwitchAtom, null);

    drawingTool.subscribeChange(_drawingChangeHandler);
    drawingTool.subscribeFinishDrawing(_finishDrawingHandler);

    return () => {
        drawingTool.unsubscribeChange();
        drawingTool.unsubscribeFinishDrawing();
    };
});
