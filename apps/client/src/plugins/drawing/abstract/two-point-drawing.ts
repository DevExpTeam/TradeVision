import { Point } from '../data-source';
import { defaultOptions, DrawingOptions } from '../options';
import { Drawing } from './drawing';
import { PrimitiveDrawing } from './primitive-drawing';
import { TwoPointDrawingPaneView } from './two-point-pane-view';

export abstract class TwoPointDrawing extends Drawing {
    _paneViews: TwoPointDrawingPaneView[] = [];
    protected _hovered = false;

    constructor(p1: Point, p2: Point | null, options?: Partial<DrawingOptions>) {
        super();
        this.points.push(p1);
        this.points.push(p2);
        this._options = {
            ...defaultOptions,
            ...options
        };
    }

    setFirstPoint(point: Point) {
        this.updatePoints(point);
    }

    setSecondPoint(point: Point) {
        this.updatePoints(null, point);
    }

    get p1() {
        return this.points[0];
    }
    get p2() {
        return this.points[1];
    }

    get hovered() {
        return this._hovered;
    }

    protected _handleMouseDownInteraction = (ev: MouseEvent) => {
        if (ev.button !== 0) return;
        PrimitiveDrawing._mouseIsDown = true;
        if (!this._latestMouseParam || !this._latestMouseParam.point) return;
        const mousePoint = PrimitiveDrawing._eventToPoint(this._latestMouseParam, this.series);
        if (!mousePoint) return;
        this._startDragMousePoint = mousePoint;
        this._startDragPoints = this._deepCopyPoints();

        this._onMouseDown();
    };
}
