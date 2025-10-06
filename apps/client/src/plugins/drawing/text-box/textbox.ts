import { MouseEventParams } from 'lightweight-charts';

import { InteractionState, PrimitiveDrawing } from '../abstract/primitive-drawing';
import { DiffPoint, Point } from '../data-source';
import { TextBoxPaneView } from './pane-view';

export interface TextBoxOptions {
    text: string;
    fontSize: number;
    fontFamily: string;
    textColor: string;
}

const defaultTextBoxOptions: TextBoxOptions = {
    text: '',
    fontSize: 30,
    fontFamily: 'Arial',
    textColor: '#FFFFFF'
};

export interface PrivateOptions {
    editTextMode: boolean;
    horizontalPixelRatio: number;
    verticalPixelRatio: number;
    textWidth: number;
}

const defaultPrivateOptions: PrivateOptions = {
    editTextMode: false,
    horizontalPixelRatio: 1,
    verticalPixelRatio: 1,
    textWidth: 0
};

export class TextBox extends PrimitiveDrawing {
    _type = 'TextBox';
    _isSingleClickDrawingType = true;

    _paneViews: TextBoxPaneView[];
    _options: TextBoxOptions;

    _privateOptions: PrivateOptions = { ...defaultPrivateOptions };

    private _hasBeenDragged = false;

    constructor(point: Point, options?: Partial<TextBoxOptions>) {
        super();
        this._options = {
            ...defaultTextBoxOptions,
            ...options
        };
        this._points.push(point);
        this._paneViews = [new TextBoxPaneView(this)];
    }

    _moveToState(state: InteractionState) {
        switch (state) {
            case InteractionState.NONE:
                document.body.style.cursor = 'default';
                this.requestUpdate();
                this._unsubscribe('mousedown', this._handleMouseDownInteraction);
                break;

            case InteractionState.HOVERING:
                document.body.style.cursor = 'pointer';
                this.requestUpdate();
                this._subscribe('mousedown', this._handleMouseDownInteraction);
                this._unsubscribe('mouseup', this._handleMouseUpInteraction);
                this.chart?.applyOptions({ handleScroll: { pressedMouseMove: true } });
                break;

            case InteractionState.DRAGGINGP1:
            case InteractionState.DRAGGINGP2:
            case InteractionState.DRAGGING:
                document.body.style.cursor = 'grabbing';
                this._subscribe('mouseup', this._handleMouseUpInteraction);
                this.chart?.applyOptions({ handleScroll: { pressedMouseMove: false } });
                break;
        }
        this._state = state;
    }

    updateAllViews() {
        this._paneViews.forEach((pw) => pw.update());
    }
    paneViews() {
        return this._paneViews;
    }

    _onDrag(diff: DiffPoint) {
        if (this._state == InteractionState.DRAGGING) {
            this._addDiffToPoint(0, diff.logical, diff.price);
        }
        if (diff.logical != 0 || diff.price != 0) {
            this._hasBeenDragged = true;
        }
    }

    applyOptions(options: Partial<TextBoxOptions>) {
        this._options = {
            ...this._options,
            ...options
        };
        this.requestUpdate();
        // if (this._changeHandler) this._changeHandler(this);
    }

    private _updateText(text: string) {
        this._options.text = text;
        this.requestUpdate();
    }

    protected _onMouseDown() {
        // this._startDragPoints = [];
        this._hasBeenDragged = false;
        return this._moveToState(InteractionState.DRAGGING);
    }

    protected _handleMouseUpInteraction = () => {
        // if (!Drawing._mouseIsDown) return;
        PrimitiveDrawing._mouseIsDown = false;
        this._moveToState(InteractionState.HOVERING);
        // check if the text box has been moved
        if (this._hasBeenDragged) {
            if (this._changeHandler) this._changeHandler(this);
            return;
        }
        this._privateOptions.editTextMode = true;
        this._subscribe('keydown', this._handleTextInput);
        this._subscribe('mouseup', this._handleClickAway);
    };

    protected _mouseIsOverDrawing(param: MouseEventParams, tolerance = 4) {
        if (!param.point) return false;

        const x1 = this._paneViews[0]._point.x;
        const y1 = this._paneViews[0]._point.y;
        if (!x1 || !y1) return false;

        const x2 = x1 + this._privateOptions.textWidth / this._privateOptions.horizontalPixelRatio;
        const y2 = y1 - this._options.fontSize / this._privateOptions.verticalPixelRatio;

        const mouseX = param.point.x;
        const mouseY = param.point.y;

        const mainX = Math.min(x1, x2);
        const mainY = Math.min(y1, y2);

        const width = Math.abs(x1 - x2);
        const height = Math.abs(y1 - y2);

        const halfTolerance = tolerance / 2;

        return (
            mouseX > mainX - halfTolerance &&
            mouseX < mainX + width + halfTolerance &&
            mouseY > mainY - halfTolerance &&
            mouseY < mainY + height + halfTolerance
        );
    }

    private _stopTextEdit() {
        this._privateOptions.editTextMode = false;
        this._unsubscribe('keydown', this._handleTextInput);
        this._unsubscribe('mouseup', this._handleClickAway);
        this.requestUpdate();
        if (this._changeHandler) this._changeHandler(this);
    }

    private _handleTextInput = (ev: KeyboardEvent) => {
        ev.preventDefault();
        ev.stopPropagation();
        if (ev.key == 'Backspace') {
            this._updateText(this._options.text.slice(0, -1));
        } else if (ev.key == 'Enter') {
            this._stopTextEdit();
        } else if (ev.key.length == 1) {
            this._updateText(this._options.text + ev.key);
        }
    };

    private _handleClickAway = () => {
        if (!this._hovered) this._stopTextEdit();
    };
}
