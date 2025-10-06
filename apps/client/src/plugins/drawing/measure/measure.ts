import { Box, BoxOptions } from '../box/box';
import { Point } from '../data-source';
import { MeasurePaneView } from './pane-view';

export class Measure extends Box {
    _type = 'Measure';

    _changeHandler = null;

    constructor(p1: Point, p2: Point, options?: Partial<BoxOptions>) {
        super(p1, p2, options);
        this._paneViews = [new MeasurePaneView(this)];
    }

    _mouseIsOverDrawing() {
        return false;
    }

    public subscribeChange(func: Function): void {}
}
