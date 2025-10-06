import { HorizontalLinePaneRenderer } from './pane-renderer';
import { HorizontalLine } from './horizontal-line';
import { DrawingPaneView, ViewPoint } from '../abstract/pane-view';

export class HorizontalLinePaneView extends DrawingPaneView {
    _source: HorizontalLine;
    _point: ViewPoint = { x: null, y: null };

    constructor(source: HorizontalLine) {
        super(source);
        this._source = source;
    }

    update() {
        if (!this._source.chart || !this._source.series || !this._source._point) return;
        const timeScale = this._source.chart.timeScale();
        const series = this._source.series;
        this._point.y = series.priceToCoordinate(this._source._point.price);
    }

    renderer() {
        return new HorizontalLinePaneRenderer(this._point, this._source._options);
    }
}
