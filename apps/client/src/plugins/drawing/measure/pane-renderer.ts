import { CanvasRenderingTarget2D } from 'fancy-canvas';
import { ViewPoint } from '../abstract/pane-view';

import { TwoPointDrawingPaneRenderer } from '../abstract/two-point-pane-renderer';
import { DrawingOptions } from '../options';

export class MeasurePaneRenderer extends TwoPointDrawingPaneRenderer {
    constructor(p1: ViewPoint, p2: ViewPoint, private stats: any) {
        super(p1, p2, {} as DrawingOptions, false);
    }

    draw(target: CanvasRenderingTarget2D) {
        target.useBitmapCoordinateSpace((scope) => {
            const scaled = this._getScaledCoordinates(scope);
            if (!scaled) return;

            const ctx = scope.context;

            const mainX = Math.min(scaled.x1, scaled.x2);
            const mainY = Math.min(scaled.y1, scaled.y2);
            const width = Math.abs(scaled.x1 - scaled.x2);
            const height = Math.abs(scaled.y1 - scaled.y2);

            ctx.beginPath();

            ctx.lineWidth = 4;
            ctx.fillStyle = '#ffffff18';
            ctx.strokeStyle = '#ffffff70';

            ctx.fillRect(mainX, mainY, width, height);

            const flippedX = scaled.x2 > scaled.x1;

            const flippedY = scaled.y2 > scaled.y1;

            const rulerX = flippedX ? mainX + width : mainX;

            ctx.moveTo(rulerX, mainY);
            ctx.lineTo(rulerX, mainY + height);

            const rulerY = flippedY ? mainY + height : mainY;

            ctx.moveTo(mainX, rulerY);
            ctx.lineTo(mainX + width, rulerY);

            ctx.stroke();

            if (this.stats.dollarPerPixel) {
                const increment = this.stats.dollarPerPixel * scope.verticalPixelRatio;
                let count = 0;
                for (let i = mainY; i < mainY + height; i += increment) {
                    const length = count % 5 == 0 ? 16 : 10;
                    ctx.beginPath();
                    ctx.lineWidth = length == 16 ? 4 : 3;
                    ctx.moveTo(rulerX, i);
                    ctx.lineTo(rulerX + (flippedX ? -length : length), i);
                    ctx.stroke();
                    count++;
                }
            }

            if (this.stats.barPerPixel) {
                const increment = this.stats.barPerPixel * scope.horizontalPixelRatio;
                let count = 0;
                for (let i = mainX; i < mainX + width; i += increment) {
                    const length = count % 5 == 0 ? 16 : 10;
                    ctx.beginPath();
                    ctx.lineWidth = length == 16 ? 4 : 3;
                    ctx.moveTo(i, rulerY);
                    ctx.lineTo(i, rulerY + (flippedY ? -length : length));
                    ctx.stroke();
                    count++;
                }
            }

            const boxHeight = 60;

            ctx.beginPath();

            ctx.fillStyle = '#1d1f25';

            ctx.font = 'bold 28px "Rethink Sans"';

            const priceDiffWidth = ctx.measureText(this.stats.priceDiff).width;
            const priceDiffPctWidth = ctx.measureText(this.stats.priceDiffPct).width;
            const logicalDiffWidth = ctx.measureText(this.stats.logicalDiff).width;

            const px = 16;
            const boxWidth = priceDiffWidth + priceDiffPctWidth + logicalDiffWidth + px * 4;

            const offsetY = scaled.y2 > scaled.y1 ? height + 36 : -94;

            ctx.translate(mainX + width / 2 - boxWidth / 2, mainY + offsetY);

            ctx.roundRect(0, 0, boxWidth, boxHeight, 8);
            ctx.fill();
            ctx.strokeStyle = '#ffffff20';
            ctx.stroke();

            ctx.fillStyle = 'white';
            ctx.fillText(this.stats.priceDiff, px, 40);

            ctx.fillStyle = this.stats.priceDiff > 0 ? '#2afa2a' : '#ff4a5a';
            ctx.fillText(this.stats.priceDiffPct, priceDiffWidth + px * 2, 40);

            ctx.fillStyle = 'white';
            ctx.fillText(this.stats.logicalDiff, priceDiffWidth + priceDiffPctWidth + px * 3, 40);

            ctx.closePath();
        });
    }
}
