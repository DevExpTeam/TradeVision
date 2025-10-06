import { CanvasRenderingTarget2D } from 'fancy-canvas';
import { ViewPoint } from '../abstract/pane-view';

import { TwoPointDrawingPaneRenderer } from '../abstract/two-point-pane-renderer';
import { setLineStyle } from '../helpers/canvas-rendering';
import { defaultOptions } from '../options';
import { BoxOptions } from './box';

export class BoxPaneRenderer extends TwoPointDrawingPaneRenderer {
    _options: BoxOptions;

    constructor(p1: ViewPoint, p2: ViewPoint, options: BoxOptions, showCircles: boolean) {
        super(p1, p2, options, showCircles);
        this._options = {
            ...defaultOptions,
            ...options
        };
    }

    draw(target: CanvasRenderingTarget2D) {
        target.useBitmapCoordinateSpace((scope) => {
            const scaled = this._getScaledCoordinates(scope);
            if (!scaled) return;

            const ctx = scope.context;
            ctx.lineWidth = this._options.width;
            ctx.strokeStyle = this._options.lineColor;
            ctx.fillStyle = this._options.fillColor;
            setLineStyle(ctx, this._options.lineStyle);

            const mainX = Math.min(scaled.x1, scaled.x2);
            const mainY = Math.min(scaled.y1, scaled.y2);
            const width = Math.abs(scaled.x1 - scaled.x2);
            const height = Math.abs(scaled.y1 - scaled.y2);

            ctx.strokeRect(mainX, mainY, width, height);
            ctx.fillRect(mainX, mainY, width, height);

            if (!this._hovered) return;
            this._drawEndCircle(scope, mainX, mainY);
            this._drawEndCircle(scope, mainX + width, mainY);
            this._drawEndCircle(scope, mainX + width, mainY + height);
            this._drawEndCircle(scope, mainX, mainY + height);
        });
    }
}
