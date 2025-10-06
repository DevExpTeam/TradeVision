import { ReactNode } from 'react';

import { FormatterValue, IFilterOption } from '@optionswatch/client/components/common/table/config';
import { CountryOption, EventCol, FilterControlQuery, EconomicsRecord, QueryOp } from '@optionswatch/common';
import moment from 'moment';
import { LocalTimezoneCheckbox } from './components/LocalTimezoneCheckbox';
import { CountryAutocomplete } from '../../common/country-auto-complete';

export const columnsTooltips: {
    [key in keyof Partial<EconomicsRecord>]: { Title: ReactNode; Description: ReactNode };
} = {
    [EventCol.DATE]: {
        Title: <p className="text-xs font-semibold mb-2">Date</p>,
        Description: (
            <>
                <p className="text-xs block">NY date/time. You can switch to your local timezone below.</p>
                <LocalTimezoneCheckbox />
            </>
        )
    }
};

export const filterOptions: {
    [key in keyof Partial<EconomicsRecord>]: IFilterOption<FormatterValue, EventCol>;
} = {
    [EventCol.DATE]: {
        type: 'list',
        sortTitle: 'Date',
        getFilterControlsFromUIFilters: (value) => {
            const values: { [key: string]: FilterControlQuery } = {
                monthAgo: {
                    lower: moment().subtract(1, 'month').format('YYYY-MM-DD'),
                    upper: moment().format('YYYY-MM-DD')
                },
                weekAgo: {
                    lower: moment().subtract(1, 'w').format('YYYY-MM-DD'),
                    upper: moment().format('YYYY-MM-DD')
                },
                fromToday: {
                    lower: moment().format('YYYY-MM-DD'),
                    upper: moment().add(2, 'y').format('YYYY-MM-DD')
                }
            };

            return { columnName: EventCol.DATE, operator: QueryOp.BET, query: values[value as string] };
        },
        filterFormatter: (_value, label) => `Date: ${label}`,
        items: [
            {
                value: 'monthAgo',
                label: 'Month ago'
            },
            {
                value: 'weekAgo',
                label: 'Week ago'
            },
            {
                value: 'fromToday',
                label: 'From Today'
            }
        ]
    },

    [EventCol.IMPACT]: {
        type: 'list',
        sortTitle: 'Impact',
        defaultFilter: 'all',
        getFilterControlsFromUIFilters: (value) => {
            return {
                columnName: EventCol.IMPACT,
                operator: QueryOp.IN,
                query: { lower: value as string, upper: null }
            };
        },
        filterFormatter: function (value, label) {
            const customLabel =
                this.multiselect && Array.isArray(value)
                    ? this.items
                          ?.map((item) => (value.includes(item.value) ? item.label : null))
                          .filter(Boolean)
                          .join(', ')
                    : label;
            return `Impact: ${customLabel}`;
        },
        items: [
            { value: 'all', label: 'All' },
            {
                value: 'high',
                label: 'High'
            },
            {
                value: 'medium',
                label: 'Medium'
            },
            {
                value: 'low',
                label: 'Low'
            }
        ],
        disableSorting: true,
        multiselect: true
    },
    [EventCol.COUNTRY]: {
        type: 'custom',
        sortTitle: 'Country',
        disableSorting: true,
        defaultFilter: 'US',
        getFilterControlsFromUIFilters: (value) => {
            return {
                columnName: EventCol.COUNTRY,
                operator: QueryOp.IN,
                query: { lower: (value as string[])?.join(',') ?? null, upper: null }
            };
        },
        filterFormatter: (value) => `Countries: ${(value as CountryOption['code'][]).join(', ')}`,
        renderComponent: (value, onFilterClick) => {
            return (
                <CountryAutocomplete
                    selectedCountries={value as CountryOption['code'][]}
                    onChange={(country) => {
                        const prev = [...(value as unknown as CountryOption['code'][])];
                        const valueIndex = prev.findIndex((c) => c === country.code);

                        if (valueIndex === -1) {
                            prev.push(country.code);
                        } else {
                            prev.splice(valueIndex, 1);
                        }
                        onFilterClick(prev);
                    }}
                    renderOptions={(options) => options.map(({ label }) => label).join(', ')}
                    additionalCountries={[
                        { code: 'WW', label: 'Worldwide' },
                        { code: 'EU', label: 'Europe' }
                    ]}
                    className="h-auto p-0 mt-1 text-xs"
                    previewClassName="h-auto text-xs text-gray-400 border border-branding-blue-light p-2 mt-1"
                    autoCompleteContentClassName="text-xs"
                />
            );
        }
    }
};
