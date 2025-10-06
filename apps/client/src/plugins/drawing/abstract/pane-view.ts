import { Coordinate, IPrimitivePaneRenderer, IPrimitivePaneView } from 'lightweight-charts';
import { PrimitiveDrawing } from './primitive-drawing';

export abstract class DrawingPaneView implements IPrimitivePaneView {
    _source: PrimitiveDrawing;

    constructor(source: PrimitiveDrawing) {
        this._source = source;
    }

    abstract update(): void;
    abstract renderer(): IPrimitivePaneRenderer;
}

export interface ViewPoint {
    x: Coordinate | null;
    y: Coordinate | null;
}
