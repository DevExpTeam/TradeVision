import { CanvasRenderingTarget2D } from 'fancy-canvas';
import {
    Coordinate,
    IChartApi,
    IPrimitivePaneRenderer,
    IPrimitivePaneView,
    ISeriesPrimitive,
    LineSeriesOptions,
    PrimitivePaneViewZOrder,
    Time
} from 'lightweight-charts';

type RegionDataEntry = {
    xHigh: Coordinate;
    yHigh: Coordinate;
    xLow: Coordinate;
    yLow: Coordinate;
};

const DEFAULT_BG_ALPHA = 0.2;

class BBPrimitivePaneRenderer implements IPrimitivePaneRenderer {
    _regionData: RegionDataEntry[];
    _backgroundColor: string;
    _backgroundAlpha: number;

    constructor(dataToRender: RegionDataEntry[], backgroundColor: string, backgroundAlpha: number = DEFAULT_BG_ALPHA) {
        this._regionData = dataToRender;
        this._backgroundColor = backgroundColor;
        this._backgroundAlpha = backgroundAlpha;
    }

    draw(target: CanvasRenderingTarget2D): void {
        return; // STUB
    }

    drawBackground(target: CanvasRenderingTarget2D): void {
        target.useBitmapCoordinateSpace((scope) => {
            const ctx = scope.context;

            if (!this._regionData.length) return;

            ctx.scale(scope.horizontalPixelRatio, scope.verticalPixelRatio);
            ctx.strokeStyle = this._backgroundColor;
            ctx.lineWidth = 1;

            ctx.beginPath();
            const region = new Path2D();
            region.moveTo(this._regionData[0].xHigh, this._regionData[0].yHigh);

            for (let i = 1, len = this._regionData.length; i < len; i += 1) {
                region.lineTo(this._regionData[i].xHigh, this._regionData[i].yHigh);
            }

            const end = this._regionData.length - 1;

            region.lineTo(this._regionData[end].xLow, this._regionData[end].yLow);
            // region.moveTo(this._regionData[end].xLow, this._regionData[end].yLow);

            for (let i = this._regionData.length - 2; i >= 0; i--) {
                region.lineTo(this._regionData[i].xLow, this._regionData[i].yLow);
            }

            region.lineTo(this._regionData[0].xHigh, this._regionData[0].yHigh);

            ctx.closePath();
            ctx.globalAlpha = this._backgroundAlpha;
            ctx.fillStyle = this._backgroundColor;
            ctx.fill(region);
        });
    }
}

class BBPrimitivePaneView implements IPrimitivePaneView {
    _source: BBPrimitive;
    _regionData: RegionDataEntry[];
    _backgroundColor: string;

    constructor(source: BBPrimitive) {
        this._source = source;
        this._regionData = [];
        this._backgroundColor = (source._series.options() as LineSeriesOptions).color;
    }

    update() {
        const timeScale = this._source._chart.timeScale();
        // const options = this._source._options;
        this._regionData = [];

        const highSeriesData = this._source._highData;
        const lowSeriesData = this._source._lowData;

        const visibleRange = timeScale.getVisibleRange();
        if (!visibleRange) return;

        const logicalRange = timeScale.getVisibleLogicalRange();
        if (!logicalRange) return;
        const logicalRangeWidth = logicalRange.to - logicalRange.from;

        // at higher numbers of bars, we don't need as much detail (and we need to render less points for performance)
        const resolution = logicalRangeWidth > 1000 ? 8 : logicalRangeWidth > 500 ? 4 : logicalRangeWidth > 250 ? 2 : 1;

        if (!highSeriesData[0]) return;

        // use the first point before the visible range (otherwise we get a gap)
        const startIndex =
            highSeriesData[0].time >= visibleRange.from
                ? 0
                : highSeriesData.findIndex((item: any) => item.time >= visibleRange.from) - 1;

        let lastPointToRender = false;
        for (let i = startIndex, len = highSeriesData.length; i < len; i += resolution) {
            if (lastPointToRender) break;

            const highSeriesItem = highSeriesData[i];
            const lowSeriesItem = lowSeriesData[i];

            if (highSeriesItem?.value == undefined) continue;

            const x = (timeScale.timeToCoordinate(lowSeriesItem?.time) || 0) as Coordinate;

            const yHigh = (this._source._series.priceToCoordinate(highSeriesItem.value) || 0) as Coordinate;
            const yLow = (this._source._series.priceToCoordinate(lowSeriesItem.value) || 0) as Coordinate;

            this._regionData.push({ xHigh: x, yHigh, xLow: x, yLow });

            // break on the next one (so we render one point out of the visible range, prevents a gap)
            if (highSeriesItem.time > visibleRange.to) {
                lastPointToRender = true;
            }
        }
    }

    zOrder(): PrimitivePaneViewZOrder {
        return 'bottom';
    }

    renderer(): IPrimitivePaneRenderer | null {
        return new BBPrimitivePaneRenderer(
            this._regionData,
            this._backgroundColor,
            this._source._options.backgroundAlpha
        );
    }
}

type BBPrimitiveOptions = {
    backgroundAlpha?: number;
};

export class BBPrimitive implements ISeriesPrimitive<Time> {
    _chart: IChartApi;
    _series: any;
    _paneViews: BBPrimitivePaneView[];
    _options: BBPrimitiveOptions;
    _requestUpdate: any;
    _highData: any;
    _lowData: any;

    constructor(chart: IChartApi, series: any, high: any, low: any, options?: BBPrimitiveOptions) {
        this._chart = chart;
        this._series = series;
        this._highData = high;
        this._lowData = low;
        this._options = options || {};
        this._paneViews = [new BBPrimitivePaneView(this)];
    }

    updateAllViews() {
        this._paneViews.forEach((pw) => pw.update());
    }

    paneViews() {
        return this._paneViews;
    }

    attached({ requestUpdate }: { requestUpdate: any }) {
        this._requestUpdate = requestUpdate;
    }

    detached() {
        this._requestUpdate = undefined;
    }
}
