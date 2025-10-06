import { TwoPointDrawingPaneView } from '../abstract/two-point-pane-view';
import { Measure } from './measure';
import { MeasurePaneRenderer } from './pane-renderer';

export class MeasurePaneView extends TwoPointDrawingPaneView {
    private _stats: any;
    constructor(source: Measure) {
        super(source);
    }

    renderer() {
        return new MeasurePaneRenderer(this._p1, this._p2, this._stats);
    }

    update() {
        if (!this._source.p1 || !this._source.p2) return;
        const series = this._source.series;
        if (!series) return;
        const y1 = series.priceToCoordinate(this._source.p1.price);
        const y2 = series.priceToCoordinate(this._source.p2.price);
        const x1 = this._getX(this._source.p1);
        const x2 = this._getX(this._source.p2);

        this._p1 = { x: x1, y: y1 };
        this._p2 = { x: x2, y: y2 };

        const priceDiff = this._source.p2.price - this._source.p1.price;

        const logicalDiff = this._source.p2.logical - this._source.p1.logical;

        const priceDiffPct = (priceDiff / this._source.p1.price) * 100;

        const prefix = priceDiff > 0 ? '+' : '';
        this._stats = {
            priceDiff: prefix + priceDiff.toFixed(2),
            priceDiffPct: prefix + priceDiffPct.toFixed(2) + '%',
            dollarPerPixel: !y2 || !y1 ? null : (y1 - y2) / priceDiff,
            barPerPixel: !x2 || !x1 ? null : (x2 - x1) / logicalDiff,
            logicalDiff: `${logicalDiff} bars`
        };
    }
}
