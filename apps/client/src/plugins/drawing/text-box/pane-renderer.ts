import { CanvasRenderingTarget2D } from 'fancy-canvas';
import { IPrimitivePaneRenderer } from 'lightweight-charts';
import { ViewPoint } from '../abstract/pane-view';
import { PrivateOptions, TextBoxOptions } from './textbox';

export class TextBoxPaneRenderer implements IPrimitivePaneRenderer {
    _point: ViewPoint;
    _options: TextBoxOptions;
    _privateOptions: PrivateOptions;

    constructor(point: ViewPoint, options: TextBoxOptions, privateOptions: PrivateOptions) {
        this._point = point;
        this._options = options;
        this._privateOptions = privateOptions;
    }

    draw(target: CanvasRenderingTarget2D) {
        target.useBitmapCoordinateSpace((scope) => {
            if (!this._point.y || !this._point.x) return;
            const scaledY = Math.round(this._point.y * scope.verticalPixelRatio);
            const scaledX = Math.round(this._point.x * scope.horizontalPixelRatio);
            const ctx = scope.context;

            ctx.font = `${this._options.fontSize}px ${this._options.fontFamily}`;
            ctx.fillStyle = this._options.textColor;

            const text = this._options.text.length == 0 ? 'Add Text' : this._options.text;
            this._privateOptions.textWidth = ctx.measureText(text).width;

            ctx.fillText(text, scaledX, scaledY);
            this._drawCaret(ctx, scaledX, scaledY);

            this._privateOptions.horizontalPixelRatio = scope.horizontalPixelRatio;
            this._privateOptions.verticalPixelRatio = scope.verticalPixelRatio;
        });
    }

    private _drawCaret(ctx: CanvasRenderingContext2D, x: number, y: number) {
        if (!this._privateOptions.editTextMode) {
            return;
        }
        const caretY = y - this._options.fontSize;
        let caretX = x;
        if (this._options.text.length > 0) {
            caretX += this._privateOptions.textWidth + this._options.fontSize / 8;
        }
        const caretWidth = 6;
        ctx.fillStyle = '#1E80F0';
        ctx.fillRect(caretX, caretY, caretWidth, this._options.fontSize + this._options.fontSize / 8);
    }
}
