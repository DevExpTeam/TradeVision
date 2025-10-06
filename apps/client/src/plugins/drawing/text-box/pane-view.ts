import { DrawingPaneView, ViewPoint } from '../abstract/pane-view';
import { TextBoxPaneRenderer } from './pane-renderer';
import { TextBox } from './textbox';

export class TextBoxPaneView extends DrawingPaneView {
    _source: TextBox;
    _point: ViewPoint = { x: null, y: null };

    constructor(source: TextBox) {
        super(source);
        this._source = source;
    }

    update() {
        if (!this._source.chart || !this._source.series || !this._source._point) return;
        const point = this._source._point;
        const timeScale = this._source.chart.timeScale();
        const series = this._source.series;
        this._point.x = timeScale.logicalToCoordinate(point.logical);
        this._point.y = series.priceToCoordinate(point.price);
    }

    renderer() {
        return new TextBoxPaneRenderer(this._point, this._source._options, this._source._privateOptions);
    }
}
