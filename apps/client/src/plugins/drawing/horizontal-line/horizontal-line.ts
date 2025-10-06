import { DeepPartial, MouseEventParams } from 'lightweight-charts';
import { Point } from '../data-source';
import { Drawing } from '../abstract/drawing';
import { DrawingOptions } from '../options';
import { HorizontalLinePaneView } from './pane-view';
import { InteractionState } from '../abstract/primitive-drawing';
import { HorizontalLineAxisView } from './axis-view';

export class HorizontalLine extends Drawing {
    _type = 'HorizontalLine';
    _isSingleClickDrawingType = true;

    _paneViews: HorizontalLinePaneView[];
    _priceAxisViews: HorizontalLineAxisView[];

    private _callbackName: string | null;

    constructor(point: Point, options: DeepPartial<DrawingOptions>, callbackName = null) {
        super(options);
        point.time = null; // time is null for horizontal lines
        this._points.push(point);
        this._paneViews = [new HorizontalLinePaneView(this)];
        this._priceAxisViews = [new HorizontalLineAxisView(this)];

        this._callbackName = callbackName;
    }

    updateAllViews() {
        this._paneViews.forEach((pw) => pw.update());
        this._priceAxisViews.forEach((tw) => tw.update());
    }

    priceAxisViews() {
        return this._priceAxisViews;
    }

    public updatePoints(...points: (Point | null)[]) {
        if (!this._point) return;
        for (const p of points) if (p) this._point.price = p.price;
        this.requestUpdate();
    }

    _moveToState(state: InteractionState) {
        switch (state) {
            case InteractionState.NONE:
                document.body.style.cursor = 'default';
                this._unsubscribe('mousedown', this._handleMouseDownInteraction);
                break;

            case InteractionState.HOVERING:
                document.body.style.cursor = 'pointer';
                this._unsubscribe('mouseup', this._handleMouseUpInteraction);
                this._subscribe('mousedown', this._handleMouseDownInteraction);
                this.chart?.applyOptions({ handleScroll: { pressedMouseMove: true } });
                break;

            case InteractionState.DRAGGING:
                document.body.style.cursor = 'grabbing';
                this._subscribe('mouseup', this._handleMouseUpInteraction);
                this.chart?.applyOptions({ handleScroll: { pressedMouseMove: false } });
                break;
        }
        this._state = state;
    }

    _onDrag(diff: any) {
        this._addDiffToPoint(0, 0, diff.price);
        this.requestUpdate();
    }

    _mouseIsOverDrawing(param: MouseEventParams, tolerance = 4) {
        if (!param.point || !this.series || !this._point) return false;
        const y = this.series.priceToCoordinate(this._point.price);
        if (!y) return false;
        return Math.abs(y - param.point.y) < tolerance;
    }

    protected _onMouseDown() {
        const hoverPoint = this._latestMouseParam?.point;
        if (!hoverPoint) return;
        return this._moveToState(InteractionState.DRAGGING);
    }
}
