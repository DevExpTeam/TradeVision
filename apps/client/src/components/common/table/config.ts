import { FilterControl, QueryOp } from '@optionswatch/common';
import { ReactNode } from 'react';

export interface IFilterOption<FormatterValue, Col> {
    type: 'list' | 'numValue' | 'custom';
    sortTitle: string;
    disableSorting?: boolean;
    filterFormatter: (value: FormatterValue, label: string) => string;
    isPremiumFeature?: boolean;
    getFilterControlsFromUIFilters?: (value: FormatterValue) => FilterControl<Col>;
    defaultFilter?: string;
    multiselect?: boolean;
    inputAdornment?: string;
    items?: Array<{
        value: string;
        label: string;
        description?: string;
    }>;
    renderComponent?: (value: FormatterValue, onFilterClick: (value: FormatterValue) => void) => ReactNode;
}

export interface IRangeValueFilter {
    min: number;
    max: number;
}

export interface INumValueFilter {
    filterType: QueryOp;
    inputValue: string | number | IRangeValueFilter;
}
export type FormatterValue = string | Array<string> | INumValueFilter | IRangeValueFilter;
