import { CanvasRenderingTarget2D } from 'fancy-canvas';
import {
    Coordinate,
    IChartApi,
    IPrimitivePaneRenderer,
    IPrimitivePaneView,
    ISeriesApi,
    ISeriesPrimitive,
    MouseEventParams,
    PrimitivePaneViewZOrder,
    SeriesOptionsMap,
    Time
} from 'lightweight-charts';

import { DividendsEntity } from '../../../../libs/entities/src';
import dividendsSvg from './dividends-event.svg';

type RenderPropsType = {
    imageYOffset: number;
};

const defaultRenderProps: RenderPropsType = {
    imageYOffset: 0
};

class DividendsPrimitivePaneRenderer implements IPrimitivePaneRenderer {
    _renderData: { stockEvent: DividendsEntity; xCoord: number }[];
    _renderProps: RenderPropsType;
    _lastPointSelected: { x: number; y: number } | null;
    _lastMouseMoveEvent: { x: number; y: number } | null;
    _onUpdateHoverState: (wasChanged: boolean) => void;
    _onUpdateSelectedEventState: (stockEventIndex: number | null) => void;

    constructor(
        renderData: { stockEvent: DividendsEntity; xCoord: number }[],
        renderProps: RenderPropsType,
        lastPointSelected: { x: number; y: number } | null,
        lastMouseMoveEvent: { x: number; y: number } | null,
        onUpdateHoverState: (wasChanged: boolean) => void,
        onUpdateSelectedEventState: (stockEventIndex: number | null) => void
    ) {
        this._renderData = renderData;
        this._renderProps = renderProps;
        this._lastPointSelected = lastPointSelected;
        this._lastMouseMoveEvent = lastMouseMoveEvent;
        this._onUpdateHoverState = onUpdateHoverState;
        this._onUpdateSelectedEventState = onUpdateSelectedEventState;
    }

    draw(target: CanvasRenderingTarget2D): void {
        target.useMediaCoordinateSpace((scope) => {
            if (!this._renderData.length) return;

            const ctx = scope.context;
            const { devicePixelRatio } = window;
            const { height } = scope.mediaSize;
            let isAnyEventHovered = false;
            let lastSelectedEventIndex: number | null = null;

            const eventHeight = 16;
            const yCoord = height - eventHeight;

            this._renderData.forEach((renderDataEntry, index) => {
                const { xCoord } = renderDataEntry;

                const imageObj = new Image();
                const color = '#1363FF';
                imageObj.src = dividendsSvg;

                const imageX = xCoord - 13;
                const imageY = yCoord - this._renderProps.imageYOffset - 10;
                const imageWidth = 26;
                const imageHeight = 26;

                ctx.drawImage(imageObj, imageX, imageY, imageWidth, imageHeight);

                const dummyPath = new Path2D(); // to get the bounding box of the image
                dummyPath.rect(imageX, imageY, imageWidth, imageHeight);

                const ratioFactor = devicePixelRatio >= 1 ? devicePixelRatio : 1;

                if (
                    this._lastPointSelected &&
                    ctx.isPointInPath(
                        dummyPath,
                        this._lastPointSelected.x * ratioFactor,
                        this._lastPointSelected.y * ratioFactor
                    )
                ) {
                    lastSelectedEventIndex = index;
                }

                if (
                    this._lastMouseMoveEvent &&
                    ctx.isPointInPath(dummyPath, this._lastMouseMoveEvent.x, this._lastMouseMoveEvent.y)
                ) {
                    const linePath = new Path2D();
                    ctx.setLineDash([4, 4]);
                    linePath.moveTo(xCoord, yCoord - 6);
                    linePath.lineTo(xCoord, 0);
                    ctx.strokeStyle = color;
                    ctx.lineWidth = 1;
                    ctx.stroke(linePath);
                    ctx.restore();

                    isAnyEventHovered = true;
                }
            });

            this._onUpdateSelectedEventState(lastSelectedEventIndex);
            this._onUpdateHoverState(isAnyEventHovered);
            ctx.closePath();
        });
    }

    drawBackground(target: CanvasRenderingTarget2D): void {} // STUB
}

class DividendsPrimitivePaneView implements IPrimitivePaneView {
    _source: DividendsPrimitive;
    _renderData: { stockEvent: DividendsEntity; xCoord: number }[] = [];
    _isAnyStockEventHovered: boolean;
    _lastSelectedEventIndex: number | null;

    constructor(source: DividendsPrimitive) {
        this._source = source;
        this._isAnyStockEventHovered = false;
        this._lastSelectedEventIndex = null;
        this._onUpdateHoverState = this._onUpdateHoverState.bind(this);
        this._onUpdateSelectedEventState = this._onUpdateSelectedEventState.bind(this);
    }

    update() {
        const timeScale = this._source._chart.timeScale();
        this._renderData = [];
        this._source._stockEventsForChart.forEach((stockEvent) => {
            if (!stockEvent.ex_dividend_date) return;
            const xCoord = (timeScale.timeToCoordinate(stockEvent.ex_dividend_date as Time) || 0) as Coordinate;

            if (xCoord > 0) this._renderData.push({ xCoord, stockEvent });
        });
    }

    _onUpdateHoverState(isAnyStockEventHovered: boolean) {
        if (this._isAnyStockEventHovered !== isAnyStockEventHovered) {
            this._isAnyStockEventHovered = isAnyStockEventHovered;
            this._source._chart.applyOptions({
                crosshair: { vertLine: { visible: !isAnyStockEventHovered } }
            });
        }
    }

    _onUpdateSelectedEventState(eventIndex: number | null) {
        if (eventIndex !== this._lastSelectedEventIndex) {
            this._lastSelectedEventIndex = eventIndex;
            const event = eventIndex !== null ? this._renderData[eventIndex] : null;
            this._source._options?.onSelectChartStockEvent?.(event);
        }
    }

    zOrder(): PrimitivePaneViewZOrder {
        return 'top'; // return "bottom";
    }

    renderer(): IPrimitivePaneRenderer | null {
        return new DividendsPrimitivePaneRenderer(
            this._renderData,
            this._source._renderProps,
            this._source._lastPointSelected,
            this._source._lastMouseMoveEvent,
            this._onUpdateHoverState,
            this._onUpdateSelectedEventState
        );
    }
}

type DividendsPrimitiveOptions = {
    onSelectChartStockEvent?: (event: { stockEvent: DividendsEntity; xCoord: number } | null) => void;
    releasedEventColor?: string;
    unreleasedEventColor?: string;
    negativeEventColor?: string;
    eventLabelFont?: string;
};

export class DividendsPrimitive implements ISeriesPrimitive<Time> {
    _chart: IChartApi;
    _priceSeries: ISeriesApi<keyof SeriesOptionsMap>;
    _stockEventsForChart: Array<DividendsEntity>;
    _options: DividendsPrimitiveOptions;
    _renderProps: RenderPropsType;
    _paneViews: DividendsPrimitivePaneView[];
    _requestUpdate: any;
    _lastPointSelected: { x: number; y: number } | null;
    _lastMouseMoveEvent: { x: number; y: number } | null;

    constructor(
        chart: IChartApi,
        priceSeries: ISeriesApi<keyof SeriesOptionsMap>,
        stockEventsForChart: Array<DividendsEntity>,
        options?: DividendsPrimitiveOptions
    ) {
        this._chart = chart;
        this._priceSeries = priceSeries;
        (this._stockEventsForChart = stockEventsForChart), (this._options = options || {});
        this._renderProps = defaultRenderProps;
        this._lastPointSelected = null;
        this._lastMouseMoveEvent = null;
        this._paneViews = [new DividendsPrimitivePaneView(this)];
        this.onClick = this.onClick.bind(this);
        this._onMouseMove = this._onMouseMove.bind(this);
        this._onVisibleTimeRangeChanged = this._onVisibleTimeRangeChanged.bind(this);
    }

    updateRenderProps(newProps: Partial<RenderPropsType>) {
        this._renderProps = { ...this._renderProps, ...newProps };
        this.updateAllViews();
        if (this._requestUpdate) this._requestUpdate();
    }

    onClick(param: MouseEventParams | null) {
        setTimeout(() => {
            this._lastPointSelected = param?.point || null;
            this.updateAllViews();
            if (this._requestUpdate) this._requestUpdate();
        }, 0);
    }

    _onVisibleTimeRangeChanged() {
        // emulate the click event in the top left corner of the chart
        this.onClick({ point: { x: 0, y: 0 } } as MouseEventParams);
        this._options?.onSelectChartStockEvent?.(null);
    }

    _onMouseMove(param: MouseEventParams) {
        this._lastMouseMoveEvent = param?.point || null;
        this.updateAllViews();

        if (this._requestUpdate) this._requestUpdate();
    }

    updateAllViews() {
        this._paneViews.forEach((pw) => pw.update());
    }

    paneViews() {
        return this._paneViews;
    }

    attached(param: { requestUpdate: any }) {
        this._chart.subscribeClick(this.onClick);
        this._chart.subscribeCrosshairMove(this._onMouseMove);
        this._chart.timeScale().subscribeVisibleTimeRangeChange(this._onVisibleTimeRangeChanged);
        this._requestUpdate = param.requestUpdate;
    }

    detached() {
        this._chart.unsubscribeClick(this.onClick);
        this._chart.unsubscribeCrosshairMove(this._onMouseMove);
        this._chart.timeScale().unsubscribeVisibleTimeRangeChange(this._onVisibleTimeRangeChanged);
        this._requestUpdate = undefined;
    }
}
