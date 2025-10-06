import { DeepPartial, MouseEventParams } from 'lightweight-charts';
import { Point } from '../data-source';
import { Drawing } from '../abstract/drawing';
import { DrawingOptions } from '../options';
import { VerticalLinePaneView } from './pane-view';
import { InteractionState } from '../abstract/primitive-drawing';

export class VerticalLine extends Drawing {
    _type = 'VerticalLine';
    _isSingleClickDrawingType = false;

    _paneViews: VerticalLinePaneView[];
    private _callbackName: string | null;

    constructor(point: Point, options: DeepPartial<DrawingOptions>, callbackName = null) {
        super(options);
        this._points.push(point);
        this._paneViews = [new VerticalLinePaneView(this)];
        this._callbackName = callbackName;
    }

    public updatePoints(...points: (Point | null)[]) {
        if (!this._point) return;
        for (const p of points) if (p) this._point = p;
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
        this._addDiffToPoint(0, diff.logical, 0);
        this.requestUpdate();
    }

    _mouseIsOverDrawing(param: MouseEventParams, tolerance = 4) {
        if (!param.point || !this.chart || !this._point) return false;
        const timeScale = this.chart.timeScale();
        let x;
        if (this._point.time) {
            x = timeScale.timeToCoordinate(this._point.time);
        } else {
            x = timeScale.logicalToCoordinate(this._point.logical);
        }
        if (!x) return false;
        return Math.abs(x - param.point.x) < tolerance;
    }

    protected _onMouseDown() {
        // this._startDragPoint = null;
        // const hoverPoint = this._latestMouseParam?.point;
        // if (!hoverPoint) return;
        return this._moveToState(InteractionState.DRAGGING);
    }
}
