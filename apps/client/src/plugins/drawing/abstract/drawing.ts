import { defaultOptions, DrawingOptions } from '../options';
import { DrawingPaneView } from './pane-view';
import { PrimitiveDrawing } from './primitive-drawing';

export abstract class Drawing extends PrimitiveDrawing {
    _paneViews: DrawingPaneView[] = [];
    _options: DrawingOptions;

    constructor(options?: Partial<DrawingOptions>) {
        super();
        this._options = {
            ...defaultOptions,
            ...options
        };
    }

    updateAllViews() {
        this._paneViews.forEach((pw) => pw.update());
    }

    paneViews() {
        return this._paneViews;
    }

    applyOptions(options: Partial<DrawingOptions>) {
        this._options = {
            ...this._options,
            ...options
        };
        this.requestUpdate();
        // if (this._changeHandler) this._changeHandler(this);
    }
}
