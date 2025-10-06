import { CanvasRenderingTarget2D } from 'fancy-canvas';
import { ViewPoint } from '../abstract/pane-view';
import { TwoPointDrawingPaneRenderer } from '../abstract/two-point-pane-renderer';
import { DrawingOptions } from '../options';
import { setLineStyle } from '../helpers/canvas-rendering';

export class TrendLinePaneRenderer extends TwoPointDrawingPaneRenderer {
    constructor(p1: ViewPoint, p2: ViewPoint, options: DrawingOptions, hovered: boolean) {
        super(p1, p2, options, hovered);
    }

    draw(target: CanvasRenderingTarget2D) {
        target.useBitmapCoordinateSpace((scope) => {
            const scaled = this._getScaledCoordinates(scope);
            if (!scaled) return;

            const ctx = scope.context;
            ctx.lineWidth = this._options.width;
            ctx.strokeStyle = this._options.lineColor;
            setLineStyle(ctx, this._options.lineStyle);
            ctx.beginPath();
            ctx.moveTo(scaled.x1, scaled.y1);
            ctx.lineTo(scaled.x2, scaled.y2);
            ctx.stroke();
            // this._drawTextLabel(scope, this._text1, x1Scaled, y1Scaled, true);
            // this._drawTextLabel(scope, this._text2, x2Scaled, y2Scaled, false);

            if (!this._hovered) return;
            this._drawEndCircle(scope, scaled.x1, scaled.y1);
            this._drawEndCircle(scope, scaled.x2, scaled.y2);
        });
    }
}
