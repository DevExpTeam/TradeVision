import { ReactNode } from 'react';

import {
    FormatterValue,
    IFilterOption,
    INumValueFilter,
    IRangeValueFilter
} from '@optionswatch/client/components/common/table/config';
import {
    FilterControlQuery,
    QueryOp,
    TrendsAiVersion,
    TrendsAlertTypeA0,
    TrendsAlertTypeV3
} from '@optionswatch/common';
import { ScreenerCol, ScreenerRecord } from '@optionswatch/common';

export const getColumnTooltips: (supportLastUpdated: string | null) => {
    [key in keyof Partial<ScreenerRecord>]: { Title: ReactNode; Description: ReactNode };
} = (supportLastUpdated) => ({
    [ScreenerCol.TREND_ALERT_TYPE]: {
        Title: <p className="text-xs font-semibold mb-1">TrendsAI</p>,
        Description: (
            <p className="text-xs block">
                AI-driven stock trend prediction for identifying key buy and sell points. <br />
                <b>Note:</b> Past performance does not guarantee future results; always do your own research and
                consider additional information.
            </p>
        )
    },
    [ScreenerCol.MARKET_CAP]: {
        Title: <p className="text-xs font-semibold mb-1">Market capitalization</p>,
        Description: <p className="text-xs">{`Total dollar value of all the shares of a company's stock`}</p>
    },
    [ScreenerCol.IV_PERCENTILE]: {
        Title: <p className="text-xs font-semibold mb-1">IV Percentile</p>,
        Description: (
            <p className="text-xs">
                {`High IV% means the market thinks there will be big price movement.`}
                <div className="mt-2">{`Relative to movements in past 1 year`}</div>
            </p>
        )
    },
    [ScreenerCol.STOCK_PRICE]: {
        Title: <p className="text-xs font-semibold mb-1">Last Price</p>,
        Description: (
            <p className="text-xs">
                Latest price of the underlying stock (updated every 5 / 30 minutes during / off market session)
            </p>
        )
    },
    [ScreenerCol.PERCENT_CHANGE]: {
        Title: <p className="text-xs font-semibold mb-1">Change, %</p>,
        Description: <p className="text-xs">% change compared to the last trading day</p>
    },
    [ScreenerCol.STD_DEV]: {
        Title: <p className="text-xs font-semibold mb-1">{`Today's Standard Deviation`}</p>,
        Description: (
            <p className="text-xs">
                {`Relative to past 20 days.`}
                <div>0 means average movement.</div>
                <div>+/- big number means big movement</div>
            </p>
        )
    },
    [ScreenerCol.OPTIONS_VOL]: {
        Title: <p className="text-xs font-semibold mb-1">{`Today's Options Volume`}</p>,
        Description: <p className="text-xs">Number of options traded today across all expiration dates</p>
    },
    [ScreenerCol.PUT_CALL_OPTIONS_RATIO]: {
        Title: <p className="text-xs font-semibold mb-1">Put-to-Call Option Volume Ratio</p>,
        Description: (
            <p className="text-xs">
                <div>
                    {`< 1 means more Calls than Puts`} <span className="text-positive">{`(Bullish)`}</span>
                </div>
                <div>
                    {`> 1 means more Puts than Calls`} <span className="text-negative">{`(Bearish)`}</span>
                </div>
            </p>
        )
    },
    [ScreenerCol.OI]: {
        Title: <p className="text-xs font-semibold mb-1">{`Today's Options Open Interest `}</p>,
        Description: (
            <p className="text-xs">Number of outstanding options to be traded today across all expiration dates</p>
        )
    },
    [ScreenerCol.DAYS_FROM_NEXT_EARNINGS]: {
        Title: <p className="text-xs font-semibold mb-1">Number of days until the next earnings event</p>,
        Description: (
            <p className="text-xs">
                Tickers with that are within 30 days of next earnings are marked with a warning sign
            </p>
        )
    },
    [ScreenerCol.DAYS_FROM_NEXT_DIV]: {
        Title: <p className="text-xs font-semibold mb-1">Number of days until the next dividend event</p>,
        Description: (
            <p className="text-xs">Tickers with that are within 30 days of next div. are marked with a warning sign</p>
        )
    },
    [ScreenerCol.DAYS_FROM_LAST_EARNINGS]: {
        Title: <p className="text-xs font-semibold mb-1">Number of days since the last earnings event</p>,
        Description: <p className="text-xs">No warning signs  for tickers that recently have earnings</p>
    },
    [ScreenerCol.BETA]: {
        Title: <p className="text-xs font-semibold mb-1">Beta</p>,
        Description: (
            <p className="text-xs">
                <div>Measure of Volatility Relative to Market</div>
                <div>{`> 1 : Same direction but more volatile.`}</div>
                <div>0 ≤ Beta ≤ 1 : Less volatile than market.</div>
                <div>{`< 0 : Moves in the opposite direction of market.`}</div>
                <div className="mt-2">Using stock price data for the past 1 year</div>
            </p>
        )
    },
    [ScreenerCol.SUPPORT]: {
        Title: <p className="text-xs font-semibold mb-1">Support</p>,
        Description: (
            <p className="text-xs">
                {`A price level where the stock tends to find buying interest. ${
                    supportLastUpdated && `(Updated at: ${supportLastUpdated})`
                }`}
            </p>
        )
    },
    [ScreenerCol.RESISTANCE]: {
        Title: <p className="text-xs font-semibold mb-1">Resistance</p>,
        Description: (
            <p className="text-xs">
                {`A price level where the stock tends to face selling pressure. ${
                    supportLastUpdated && `(Updated at: ${supportLastUpdated})`
                }`}
            </p>
        )
    },
    [ScreenerCol.SECTOR]: {
        Title: <p className="text-xs font-semibold mb-1">Sector</p>,
        Description: (
            <p className="text-xs">
                The industry sector the company belongs to (e.g., Oils-Energy, Consumer Discretionary).
            </p>
        )
    }
});

const trendsFilterItemsConfig: {
    [key in TrendsAiVersion]: IFilterOption<FormatterValue, ScreenerCol>['items'];
} = {
    [TrendsAiVersion.V3]: [
        { value: 'all', label: 'All' },
        {
            value: TrendsAlertTypeV3.BULL.toString(),
            label: 'Bullish'
        },
        {
            value: TrendsAlertTypeV3.BEAR.toString(),
            label: 'Bearish'
        }
    ],
    [TrendsAiVersion.A0]: [
        { value: 'all', label: 'All' },
        {
            value: TrendsAlertTypeA0.BUY.toString(),
            label: 'Bullish'
        },
        {
            value: TrendsAlertTypeA0.BUY_MINUS.toString(),
            label: 'Hold'
        },
        {
            value: TrendsAlertTypeA0.EXIT.toString(),
            label: 'Bearish'
        }
    ]
};

export const getFilterOptions: (trendsAiVersion: TrendsAiVersion) => {
    [key in keyof Partial<ScreenerRecord>]: IFilterOption<FormatterValue, ScreenerCol>;
} = (trendsAiVersion) => {
    return {
        [ScreenerCol.ID]: {
            type: 'list',
            sortTitle: 'Ticker',
            filterFormatter: () => `Ticker`
        },
        [ScreenerCol.TREND_ALERT_TYPE]: {
            type: 'list',
            sortTitle: 'Trends',
            disableSorting: true,
            filterFormatter: function (value, label) {
                const customLabel =
                    this.multiselect && Array.isArray(value)
                        ? this.items
                              ?.map((item) => (value.includes(item.value) ? item.label : null))
                              .filter(Boolean)
                              .join(', ')
                        : label;
                return `Trends: ${customLabel}`;
            },
            isPremiumFeature: true,
            multiselect: true,
            items: trendsFilterItemsConfig[trendsAiVersion]
        },
        [ScreenerCol.MARKET_CAP]: {
            type: 'list',
            sortTitle: 'M/Cap',
            filterFormatter: () => `M/Cap`
        },
        [ScreenerCol.IV_PERCENTILE]: {
            type: 'numValue',
            sortTitle: 'IV',
            inputAdornment: '%',
            getFilterControlsFromUIFilters: (value) => {
                const { inputValue, filterType } = value as INumValueFilter;
                return {
                    columnName: ScreenerCol.IV_PERCENTILE,
                    operator: filterType,
                    query:
                        filterType === QueryOp.BET
                            ? {
                                  lower: String((inputValue as IRangeValueFilter).min),
                                  upper: String((inputValue as IRangeValueFilter).max)
                              }
                            : { lower: String(inputValue), upper: null }
                };
            },
            filterFormatter: (value) => {
                const { filterType, inputValue } = value as INumValueFilter;

                return filterType === QueryOp.BET
                    ? `IV: ${(inputValue as IRangeValueFilter).min}% - ${(inputValue as IRangeValueFilter).max}%`
                    : `IV: ${filterType === QueryOp.GTE ? '>=' : '<='}${inputValue}%`;
            },
            items: [
                {
                    value: QueryOp.LTE,
                    label: 'Less than or equal'
                },
                {
                    value: QueryOp.BET,
                    label: 'Between'
                },
                {
                    value: QueryOp.GTE,
                    label: 'Greater than or equal'
                }
            ]
        },
        [ScreenerCol.STOCK_PRICE]: {
            type: 'numValue',
            sortTitle: 'Last',
            getFilterControlsFromUIFilters: (value) => {
                const { inputValue, filterType } = value as INumValueFilter;
                return {
                    columnName: ScreenerCol.STOCK_PRICE,
                    operator: filterType,
                    query:
                        filterType === QueryOp.BET
                            ? {
                                  lower: String((inputValue as IRangeValueFilter).min),
                                  upper: String((inputValue as IRangeValueFilter).max)
                              }
                            : { lower: String(inputValue), upper: null }
                };
            },
            filterFormatter: (value) => {
                const { filterType, inputValue } = value as INumValueFilter;

                return filterType === QueryOp.BET
                    ? `Last: ${(inputValue as IRangeValueFilter).min}$ - ${(inputValue as IRangeValueFilter).max}$`
                    : `Last: ${filterType === QueryOp.GTE ? '>=' : '<='}${inputValue}$`;
            },
            items: [
                {
                    value: QueryOp.LTE,
                    label: 'Less than or equal'
                },
                {
                    value: QueryOp.BET,
                    label: 'Between'
                },
                {
                    value: QueryOp.GTE,
                    label: 'Greater than or equal'
                }
            ]
        },
        [ScreenerCol.PERCENT_CHANGE]: {
            type: 'numValue',
            sortTitle: 'Change',
            inputAdornment: '%',

            getFilterControlsFromUIFilters: (value) => {
                const { inputValue, filterType } = value as INumValueFilter;
                return {
                    columnName: ScreenerCol.PERCENT_CHANGE,
                    operator: filterType,
                    query:
                        filterType === QueryOp.BET
                            ? {
                                  lower: String((inputValue as IRangeValueFilter).min),
                                  upper: String((inputValue as IRangeValueFilter).max)
                              }
                            : { lower: String(inputValue), upper: null }
                };
            },
            filterFormatter: (value) => {
                const { filterType, inputValue } = value as INumValueFilter;
                return filterType === QueryOp.BET
                    ? `Change: ${(inputValue as IRangeValueFilter).min}% - ${(inputValue as IRangeValueFilter).max}%`
                    : `Change: ${filterType === QueryOp.GTE ? '>=' : '<='}${inputValue}%`;
            },
            items: [
                {
                    value: QueryOp.LTE,
                    label: 'Less than or equal'
                },
                {
                    value: QueryOp.BET,
                    label: 'Between'
                },
                {
                    value: QueryOp.GTE,
                    label: 'Greater than or equal'
                }
            ]
        },
        [ScreenerCol.STD_DEV]: {
            type: 'numValue',
            sortTitle: 'Std.Dev',
            getFilterControlsFromUIFilters: (value) => {
                const { inputValue, filterType } = value as INumValueFilter;

                return {
                    columnName: ScreenerCol.STD_DEV,
                    operator: filterType,
                    query:
                        filterType === QueryOp.BET
                            ? {
                                  lower: String((inputValue as IRangeValueFilter).min),
                                  upper: String((inputValue as IRangeValueFilter).max)
                              }
                            : { lower: String(inputValue), upper: null }
                };
            },
            filterFormatter: (value) => {
                const { filterType, inputValue } = value as INumValueFilter;
                return filterType === QueryOp.BET
                    ? `Std.Dev: ${(inputValue as IRangeValueFilter).min} - ${(inputValue as IRangeValueFilter).max}`
                    : `Std.Dev: ${filterType === QueryOp.GTE ? '>=' : '<='}${inputValue}`;
            },
            items: [
                {
                    value: QueryOp.LTE,
                    label: 'Less than or equal'
                },
                {
                    value: QueryOp.BET,
                    label: 'Between'
                },
                {
                    value: QueryOp.GTE,
                    label: 'Greater than or equal'
                }
            ]
        },
        [ScreenerCol.OPTIONS_VOL]: {
            type: 'numValue',
            sortTitle: 'Vol',
            getFilterControlsFromUIFilters: (value) => {
                const { inputValue, filterType } = value as INumValueFilter;
                return {
                    columnName: ScreenerCol.OPTIONS_VOL,
                    operator: filterType,
                    query:
                        filterType === QueryOp.BET
                            ? {
                                  lower: String((inputValue as IRangeValueFilter).min),
                                  upper: String((inputValue as IRangeValueFilter).max)
                              }
                            : { lower: String(inputValue), upper: null }
                };
            },
            filterFormatter: (value) => {
                const { filterType, inputValue } = value as INumValueFilter;
                return filterType === QueryOp.BET
                    ? `Vol: ${(inputValue as IRangeValueFilter).min} - ${(inputValue as IRangeValueFilter).max}`
                    : `Vol: ${filterType === QueryOp.GTE ? '>=' : '<='}${inputValue}`;
            },
            items: [
                {
                    value: QueryOp.LTE,
                    label: 'Less than or equal'
                },
                {
                    value: QueryOp.BET,
                    label: 'Between'
                },
                {
                    value: QueryOp.GTE,
                    label: 'Greater than or equal'
                }
            ]
        },
        [ScreenerCol.PUT_CALL_OPTIONS_RATIO]: {
            type: 'list',
            sortTitle: 'Put:Call',
            filterFormatter: () => `Put:Call`
        },
        [ScreenerCol.OI]: {
            type: 'numValue',
            sortTitle: 'OI',
            getFilterControlsFromUIFilters: (value) => {
                const { inputValue, filterType } = value as INumValueFilter;
                return {
                    columnName: ScreenerCol.OI,
                    operator: filterType,
                    query:
                        filterType === QueryOp.BET
                            ? {
                                  lower: String((inputValue as IRangeValueFilter).min),
                                  upper: String((inputValue as IRangeValueFilter).max)
                              }
                            : { lower: String(inputValue), upper: null }
                };
            },
            filterFormatter: (value) => {
                const { filterType, inputValue } = value as INumValueFilter;
                return filterType === QueryOp.BET
                    ? `OI: ${(inputValue as IRangeValueFilter).min} - ${(inputValue as IRangeValueFilter).max}`
                    : `OI: ${filterType === QueryOp.GTE ? '>=' : '<='}${inputValue}`;
            },
            items: [
                {
                    value: QueryOp.LTE,
                    label: 'Less than or equal'
                },
                {
                    value: QueryOp.BET,
                    label: 'Between'
                },
                {
                    value: QueryOp.GTE,
                    label: 'Greater than or equal'
                }
            ]
        },
        [ScreenerCol.DAYS_FROM_NEXT_EARNINGS]: {
            type: 'numValue',
            sortTitle: 'Next Earn',
            getFilterControlsFromUIFilters: (value) => {
                const { inputValue, filterType } = value as INumValueFilter;

                return {
                    columnName: ScreenerCol.DAYS_FROM_NEXT_EARNINGS,
                    operator: filterType,
                    query:
                        filterType === QueryOp.BET
                            ? {
                                  lower: String((inputValue as IRangeValueFilter).min),
                                  upper: String((inputValue as IRangeValueFilter).max)
                              }
                            : { lower: String(inputValue), upper: null }
                };
            },
            filterFormatter: (value) => {
                const { filterType, inputValue } = value as INumValueFilter;
                return filterType === QueryOp.BET
                    ? `Next Earn: ${(inputValue as IRangeValueFilter).min} - ${(inputValue as IRangeValueFilter).max}`
                    : `Next Earn: ${filterType === QueryOp.GTE ? '>=' : '<='}${inputValue}`;
            },
            items: [
                {
                    value: QueryOp.LTE,
                    label: 'Less than or equal'
                },
                {
                    value: QueryOp.BET,
                    label: 'Between'
                },
                {
                    value: QueryOp.GTE,
                    label: 'Greater than or equal'
                }
            ]
        },
        [ScreenerCol.DAYS_FROM_NEXT_DIV]: {
            type: 'list',
            sortTitle: 'Next Div',
            filterFormatter: () => `Next Div`
        },
        [ScreenerCol.DAYS_FROM_LAST_EARNINGS]: {
            type: 'numValue',
            sortTitle: 'Last Earn',
            getFilterControlsFromUIFilters: (value) => {
                const { inputValue, filterType } = value as INumValueFilter;

                return {
                    columnName: ScreenerCol.DAYS_FROM_LAST_EARNINGS,
                    operator: filterType,
                    query:
                        filterType === QueryOp.BET
                            ? {
                                  lower: String((inputValue as IRangeValueFilter).min),
                                  upper: String((inputValue as IRangeValueFilter).max)
                              }
                            : { lower: String(inputValue), upper: null }
                };
            },
            filterFormatter: (value) => {
                const { filterType, inputValue } = value as INumValueFilter;
                return filterType === QueryOp.BET
                    ? `Last Earn: ${(inputValue as IRangeValueFilter).min} - ${(inputValue as IRangeValueFilter).max}`
                    : `Last Earn: ${filterType === QueryOp.GTE ? '>=' : '<='}${inputValue}`;
            },
            items: [
                {
                    value: QueryOp.LTE,
                    label: 'Less than or equal'
                },
                {
                    value: QueryOp.BET,
                    label: 'Between'
                },
                {
                    value: QueryOp.GTE,
                    label: 'Greater than or equal'
                }
            ]
        },
        [ScreenerCol.BETA]: {
            type: 'list',
            sortTitle: 'Beta',
            getFilterControlsFromUIFilters: (value) => {
                const values: { [key: string]: FilterControlQuery } = {
                    moreVolatile: { lower: '1', upper: '10000000' },
                    lessVolatile: {
                        lower: '0',
                        upper: '1'
                    },
                    oppositeDirection: {
                        lower: '-10000000',
                        upper: '1'
                    }
                };

                return { columnName: ScreenerCol.BETA, operator: QueryOp.BET, query: values[value as string] };
            },
            filterFormatter: (_value, label) => `Beta: ${label}`,
            items: [
                { value: 'all', label: 'All' },
                {
                    value: 'moreVolatile',
                    label: 'More volatile',
                    description: '> 1'
                },
                {
                    value: 'lessVolatile',
                    label: 'Less volatile',
                    description: '0 ≤ Beta ≤ 1'
                },
                {
                    value: 'oppositeDirection',
                    label: 'Opposite direction',
                    description: '< 0'
                }
            ]
        }
    };
};
