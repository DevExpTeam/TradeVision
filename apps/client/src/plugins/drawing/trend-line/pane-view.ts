import { TwoPointDrawingPaneView } from '../abstract/two-point-pane-view';
import { TrendLinePaneRenderer } from './pane-renderer';
import { TrendLine } from './trend-line';

export class TrendLinePaneView extends TwoPointDrawingPaneView {
    constructor(source: TrendLine) {
        super(source);
    }

    renderer() {
        return new TrendLinePaneRenderer(this._p1, this._p2, this._source._options, this._source.hovered);
    }
}
