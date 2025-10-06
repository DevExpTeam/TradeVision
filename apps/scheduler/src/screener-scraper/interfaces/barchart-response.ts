import IBarChartRecord from './barchart-record';

export default interface IBarChartResponse {
    total: number;
    count: number;
    data: {
        raw: IBarChartRecord;
    }[];
}
