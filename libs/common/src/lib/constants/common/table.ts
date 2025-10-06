import { Tabs } from '../../constants';

export enum QueryOp {
    EQ = 'eq',
    NE = 'ne',
    GT = 'greater',
    GTE = 'gte',
    LT = 'less',
    LTE = 'lte',
    IN = 'in',
    NIN = 'nin',
    BET = 'between'
}

export interface IRangeValueFilter {
    min: number;
    max: number;
}

export interface INumValueFilter {
    filterType: QueryOp;
    inputValue: string | number | IRangeValueFilter;
}
export type FormatterValue = string | string[] | INumValueFilter | IRangeValueFilter;

export enum SortDir {
    ASC = 'asc',
    DESC = 'desc'
}

export type SortControl<T> = { field: T; direction: SortDir };

export type PaginationSettings<T> = {
    limit?: number;
    offset?: number;
    sort?: Array<SortControl<T>>;
};

export type FilterControlQuery = { lower: string | null; upper: string | null };
export type UIFilter<Col> = { value: FormatterValue; id: Col };
export type FilterControl<T> = {
    columnName: T;
    operator: QueryOp;
    query: FilterControlQuery;
};

export type EarningsAlertType = 'only' | 'include' | 'exclude';

// TODO: create common table type and extend for every table needs
export type TableSettings<X, Y> = {
    filterControls?: Array<FilterControl<X>>;
    uiFilters?: Array<UIFilter<Y>>;
    globalFilter?: Array<string>;
    excludeEarnings?: EarningsAlertType;
    excludeEtf?: boolean;
    trendAlertType?: string;
    selectedTab?: Tabs | null;
    version: number;
    useLocalTimezone?: boolean;
} & PaginationSettings<Y>;
