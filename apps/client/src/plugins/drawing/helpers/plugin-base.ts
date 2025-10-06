import {
    DataChangedScope,
    IChartApi,
    ISeriesApi,
    ISeriesPrimitive,
    SeriesAttachedParameter,
    SeriesOptionsMap,
    Time
} from 'lightweight-charts';

//* PluginBase is a useful base to build a plugin upon which
//* already handles creating getters for the chart and series,
//* and provides a requestUpdate method.
export abstract class PluginBase implements ISeriesPrimitive<Time> {
    private _chart: IChartApi | undefined = undefined;
    private _series: ISeriesApi<keyof SeriesOptionsMap> | undefined = undefined;

    protected dataUpdated?(scope: DataChangedScope): void;
    protected requestUpdate(): void {
        if (this._requestUpdate) this._requestUpdate();
    }
    private _requestUpdate?: () => void;

    public attached({ chart, series, requestUpdate }: SeriesAttachedParameter<Time>) {
        this._chart = chart;
        this._series = series;
        this._series.subscribeDataChanged(this._fireDataUpdated);
        this._requestUpdate = requestUpdate;
        if (requestUpdate) requestUpdate();
    }

    public detached() {
        this._chart = undefined;
        this._series = undefined;
        this._requestUpdate = undefined;
    }

    public get chart(): IChartApi | null {
        // if (this._chart == undefined) {
        // 	throw new Error("chart is undefined")
        // }
        return this._chart || null;
    }

    public get series(): ISeriesApi<keyof SeriesOptionsMap> | null {
        // if (this._series == undefined) {
        // 	throw new Error("series is undefined")
        // }
        return this._series || null;
    }

    private _fireDataUpdated(scope: DataChangedScope) {
        if (this.dataUpdated) {
            this.dataUpdated(scope);
        }
    }
}
