import { ISeriesApi, Logical, MouseEventParams, SeriesType } from 'lightweight-charts';

import { DrawingJSON, DrawingPoint } from '@optionswatch/common';
import { DiffPoint, Point } from '../data-source';
import { PluginBase } from '../helpers/plugin-base';

export enum InteractionState {
    NONE,
    HOVERING,
    DRAGGING,
    DRAGGINGP1,
    DRAGGINGP2,
    DRAGGINGP3,
    DRAGGINGP4
}

export abstract class PrimitiveDrawing extends PluginBase {
    abstract _type: string;
    abstract _options: any;
    protected _points: (Point | null)[] = [];
    private _id: string;

    protected _state: InteractionState = InteractionState.NONE;

    protected _startDragMousePoint: Point | null = null;
    protected _startDragPoints: (Point | null)[] = [];

    protected _latestMouseParam: MouseEventParams | null = null;

    static _mouseIsDown = false;

    protected _listeners: any[] = [];

    abstract _isSingleClickDrawingType: boolean;
    protected _hovered = false;

    protected _changeHandler: Function | null = null;

    private onHoverHandler: (() => void) | null = null;
    private onHoverEndHandler: (() => void) | null = null;

    constructor() {
        super();
    }

    public updatePoints(...points: (Point | null)[]) {
        for (let i = 0; i < this.points.length; i++) {
            if (points[i] == null) continue;
            this.points[i] = points[i] as Point;
        }
        this.requestUpdate();
    }

    detach() {
        document.body.style.cursor = 'default';
        this.chart?.applyOptions({ handleScroll: { pressedMouseMove: true } });
        this.detachFromPrimitive();
    }

    detachFromPrimitive() {
        if (this.series == null) return;
        this._moveToState(InteractionState.NONE);
        this.series.detachPrimitive(this);
        for (const s of this._listeners) {
            document.body.removeEventListener(s.name, s.listener);
        }
    }

    get points() {
        return this._points;
    }

    get _point() {
        return this._points[0];
    }
    set _point(p: Point | null) {
        this._points[0] = p;
    }

    get id() {
        return this._id;
    }

    protected _subscribe(name: keyof DocumentEventMap, listener: any) {
        document.body.addEventListener(name, listener);
        this._listeners.push({ name: name, listener: listener });
    }

    protected _unsubscribe(name: keyof DocumentEventMap, callback: any) {
        document.body.removeEventListener(name, callback);

        const toRemove = this._listeners.find((x) => x.name === name && x.listener === callback);
        this._listeners.splice(this._listeners.indexOf(toRemove), 1);
    }

    _handleHoverInteraction(param: MouseEventParams) {
        this._latestMouseParam = param;
        if (PrimitiveDrawing._mouseIsDown) {
            this._handleDragInteraction(param);
        } else {
            if (this._mouseIsOverDrawing(param)) {
                this._hovered = true;
                if (this._state != InteractionState.NONE) return;
                this._moveToState(InteractionState.HOVERING);
                // PrimitiveDrawing.hoveredObject = PrimitiveDrawing.lastHoveredObject = this;
                if (this.onHoverHandler) this.onHoverHandler();
            } else {
                this._hovered = false;
                if (this._state == InteractionState.NONE) return;
                this._moveToState(InteractionState.NONE);
                if (this.onHoverEndHandler) this.onHoverEndHandler();
                // if (PrimitiveDrawing.hoveredObject === this) PrimitiveDrawing.hoveredObject = null;
            }
        }
    }

    public static _eventToPoint(param: MouseEventParams, series: ISeriesApi<SeriesType> | null) {
        if (!series || !param.point || !param.logical) return null;
        const barPrice = series.coordinateToPrice(param.point.y);
        if (barPrice == null) return null;
        return {
            time: param.time || null,
            logical: param.logical,
            price: barPrice.valueOf()
        };
    }

    protected static _getDiff(p1: Point, p2: Point): DiffPoint {
        const diff: DiffPoint = {
            logical: p1.logical - p2.logical,
            price: p1.price - p2.price
        };
        return diff;
    }

    protected _addDiffToPoint(idx: number, logicalDiff: number, priceDiff: number) {
        const dragPoint = this._startDragPoints[idx];
        const point = this._points[idx];
        if (!dragPoint || !point || !this.series) return;
        point.logical = (dragPoint.logical + logicalDiff) as Logical;
        point.price = dragPoint.price + priceDiff;
        point.time = this.series.dataByIndex(point.logical)?.time || null;
    }

    protected _handleMouseDownInteraction = (ev: MouseEvent) => {
        if (ev.button !== 0) return; // only left clicks
        PrimitiveDrawing._mouseIsDown = true;
        if (!this._latestMouseParam) return;
        const mousePoint = PrimitiveDrawing._eventToPoint(this._latestMouseParam, this.series);

        this._startDragMousePoint = mousePoint;
        this._startDragPoints = this._deepCopyPoints();

        this._onMouseDown();
    };

    protected _handleMouseUpInteraction = () => {
        // if (!Drawing._mouseIsDown) return;
        PrimitiveDrawing._mouseIsDown = false;
        this._startDragMousePoint = null;
        this._moveToState(InteractionState.HOVERING);
        if (this._changeHandler) this._changeHandler(this);
    };

    private _handleDragInteraction(param: MouseEventParams): void {
        if (
            this._state != InteractionState.DRAGGING &&
            this._state != InteractionState.DRAGGINGP1 &&
            this._state != InteractionState.DRAGGINGP2 &&
            this._state != InteractionState.DRAGGINGP3 &&
            this._state != InteractionState.DRAGGINGP4
        ) {
            return;
        }
        const mousePoint = PrimitiveDrawing._eventToPoint(param, this.series);
        if (!mousePoint || !this._startDragMousePoint) return;

        const diff = PrimitiveDrawing._getDiff(mousePoint, this._startDragMousePoint);
        this._onDrag(diff);
        this.requestUpdate();

        // this._startDragPoint = mousePoint;
    }

    protected _deepCopyPoints() {
        const copiedPoints: (Point | null)[] = [];
        for (const p of this._points) {
            if (p == null) {
                copiedPoints.push(p);
                continue;
            }
            copiedPoints.push({ time: p.time, logical: p.logical, price: p.price });
        }
        return copiedPoints;
    }

    public exportToJSON(): DrawingJSON {
        return {
            type: this._type,
            points: this._points as DrawingPoint[],
            options: this._options,
            id: this._id
        };
    }

    public isSameAs(json: DrawingJSON) {
        return this._id == json.id;
    }

    public subscribeChange(func: Function) {
        this._changeHandler = func;
    }

    public runChangeHandler() {
        if (this._changeHandler) this._changeHandler(this);
    }

    generateID() {
        this._id = Math.random().toString(36).substring(2) + Date.now().toString(36);
    }

    addID(id: string) {
        this._id = id;
    }

    subscribeHover(func: () => void) {
        this.onHoverHandler = func;
    }

    subscribeHoverEnd(func: () => void) {
        this.onHoverEndHandler = func;
    }

    protected abstract _onMouseDown(): void;
    protected abstract _onDrag(diff: DiffPoint): void;
    protected abstract _moveToState(state: InteractionState): void;
    protected abstract _mouseIsOverDrawing(param: MouseEventParams): boolean;
    abstract applyOptions(options: any): void;
}
