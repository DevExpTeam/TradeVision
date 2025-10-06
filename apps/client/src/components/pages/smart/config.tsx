import { FormatterValue, IFilterOption, INumValueFilter } from '@optionswatch/client/components/common/table/config';
import { FilterControlQuery, QueryOp, UIFilter } from '@optionswatch/common';
import {
    Tabs,
    UnusualTradeCol,
    UnusualTradeFilterCol,
    UnusualTradeRecord,
    UnusualTradeSentiment
} from '@optionswatch/common';
import { SortingState } from '@tanstack/react-table';
import moment from 'moment';
import { ReactNode } from 'react';

export interface PredefinedFiltersTab {
    id: Tabs;
    label: string;
    tooltipText: string;
    defaultFilters?: Array<UIFilter<UnusualTradeCol>>;
    defaultSorting?: SortingState;
}

export const premiumFormatter = Intl.NumberFormat('en', { notation: 'compact' });

export const getSentiment = (sentiment: UnusualTradeSentiment) => (sentiment === 0 ? 'bearish' : 'bullish');

export const getInfoFromTrade = (trade: UnusualTradeRecord[UnusualTradeFilterCol.TRADE]) => {
    const [action, _strike, callOrPut] = trade.split(' ');

    return { action, callOrPut };
};

export const columnsTooltips: {
    [key in keyof Partial<UnusualTradeRecord>]: { Title: ReactNode; Description: ReactNode };
} = {
    [UnusualTradeCol.EXPIRATION]: {
        Title: <p className="text-xs font-semibold mb-2">Expiration</p>,
        Description: <p className="text-xs">Expiration date of the option contract traded</p>
    },
    [UnusualTradeCol.STRIKE]: {
        Title: <p className="text-xs font-semibold mb-2">Strike</p>,
        Description: <p className="text-xs">Strike price of the option contract when it was bought or sold</p>
    },
    [UnusualTradeCol.LAST_PRICE]: {
        Title: <p className="text-xs font-semibold mb-2">Ticker Price</p>,
        Description: (
            <p className="text-xs">
                Price of the underlying asset when the option was executed (not current asset price)
            </p>
        )
    },
    [UnusualTradeCol.SENTIMENT]: {
        Title: <p className="text-xs font-semibold mb-2">Sentiment</p>,
        Description: (
            <p className="text-xs">
                <b>Bullish</b> (profitable when asset price goes up) or <b>Bearish</b> (profitable when asset price goes
                down)
            </p>
        )
    },
    [UnusualTradeCol.TRADE]: {
        Title: <p className="text-xs font-semibold mb-2">Trade</p>,
        Description: (
            <p className="text-xs">
                Description of what the trade is (buy / sell + put / call option @ a certain strike price)
            </p>
        )
    },
    // [UnusualTradeCol.OTM]: {
    //     Title: <Typography  >OTM, %</Typography>,
    //     Description: <Typography >{`Out-of-the-Money Percentage - Indicates the likelihood of an option expiring worthless, as it's currently beyond the market price`}</Typography>
    // },
    [UnusualTradeCol.POP]: {
        Title: <p className="text-xs font-semibold mb-2">Chance of profit, %</p>,
        Description: (
            <p className="text-xs">
                Market expectation of how likely the option trade will be profitable at expiration. Prediction not
                actual
            </p>
        )
    },
    [UnusualTradeCol.TS]: {
        Title: <p className="text-xs font-semibold mb-2">Time Since</p>,
        Description: <p className="text-xs">How long since the trade was placed</p>
    },
    [UnusualTradeCol.PREMIUM]: {
        Title: <p className="text-xs font-semibold mb-2">Premium</p>,
        Description: (
            <p className="text-xs">
                The cost of an option contract. If the trade is a sell then it is amount received, otherwise amount paid
            </p>
        )
    },
    [UnusualTradeCol.RELATIVE_SIZE]: {
        Title: <p className="text-xs font-semibold mb-2">Unusualness</p>,
        Description: (
            <p className="text-xs">
                Size of trade relative to existing open interest. A trade is unusual if it is a big trade relative to
                how much open interest there is
            </p>
        )
    }
};

export const filterOptions: {
    [key in keyof Partial<UnusualTradeRecord>]: IFilterOption<FormatterValue, UnusualTradeCol>;
} = {
    [UnusualTradeCol.EXPIRATION]: {
        type: 'list',
        sortTitle: 'Expiration',
        getFilterControlsFromUIFilters: (value) => {
            const values: { [key: string]: FilterControlQuery } = {
                ultraShort: { lower: moment().format('YYYY-MM-DD'), upper: moment().add(1, 'w').format('YYYY-MM-DD') },
                short: {
                    lower: moment().tz('America/New_York').add(1, 'w').format('YYYY-MM-DD'),
                    upper: moment().tz('America/New_York').add(1, 'M').format('YYYY-MM-DD')
                },
                medium: {
                    lower: moment().tz('America/New_York').add(1, 'M').format('YYYY-MM-DD'),
                    upper: moment().tz('America/New_York').add(3, 'M').format('YYYY-MM-DD')
                },
                long: {
                    lower: moment().tz('America/New_York').add(3, 'M').format('YYYY-MM-DD'),
                    upper: moment().tz('America/New_York').add(2, 'y').format('YYYY-MM-DD')
                }
            };

            return { columnName: UnusualTradeCol.EXPIRATION, operator: QueryOp.BET, query: values[value as string] };
        },
        filterFormatter: (_value, label) => `Expiration: ${label}`,
        items: [
            { value: 'all', label: 'All' },
            {
                value: 'ultraShort',
                label: 'Ultra short',
                description: '< 1 week'
            },
            {
                value: 'short',
                label: 'Short',
                description: '1 week - 1 month'
            },
            {
                value: 'medium',
                label: 'Medium',
                description: '1-3 month'
            },
            {
                value: 'long',
                label: 'Long',
                description: '3+ month'
            }
        ]
    },
    [UnusualTradeCol.STRIKE]: {
        type: 'numValue',
        sortTitle: 'Strike',
        getFilterControlsFromUIFilters: (value) => {
            const { inputValue, filterType } = value as INumValueFilter;

            return {
                columnName: UnusualTradeCol.STRIKE,
                operator: filterType,
                query: { lower: String(inputValue), upper: null }
            };
        },
        filterFormatter: (value) => {
            const { filterType, inputValue } = value as INumValueFilter;
            return `Strike: ${filterType === QueryOp.GTE ? '>=' : '<='}$${inputValue}`;
        },
        items: [
            {
                value: QueryOp.LTE,
                label: 'Less than or equal'
            },
            {
                value: QueryOp.GTE,
                label: 'Greater than or equal'
            }
        ]
    },
    [UnusualTradeCol.LAST_PRICE]: {
        type: 'numValue',
        sortTitle: 'Ticker Price',
        getFilterControlsFromUIFilters: (value) => {
            const { inputValue, filterType } = value as INumValueFilter;

            return {
                columnName: UnusualTradeCol.LAST_PRICE,
                operator: filterType,
                query: { lower: String(inputValue), upper: null }
            };
        },
        filterFormatter: (value) => {
            const { filterType, inputValue } = value as INumValueFilter;
            return `Ticker Price: ${filterType === QueryOp.GTE ? '>=' : '<='}$${inputValue}`;
        },
        items: [
            {
                value: QueryOp.LTE,
                label: 'Less than or equal'
            },
            {
                value: QueryOp.GTE,
                label: 'Greater than or equal'
            }
        ]
    },
    [UnusualTradeCol.SENTIMENT]: {
        type: 'list',
        sortTitle: 'Sentiment',
        disableSorting: true,
        getFilterControlsFromUIFilters: (value) => {
            return {
                columnName: UnusualTradeCol.SENTIMENT,
                operator: QueryOp.EQ,
                query: {
                    lower: String(value === 'bullish' ? UnusualTradeSentiment.BULLISH : UnusualTradeSentiment.BEARISH),
                    upper: null
                }
            };
        },
        filterFormatter: (_value, label) => `Sentiment: ${label}`,
        items: [
            {
                value: 'all',
                label: 'All'
            },
            {
                value: 'bullish',
                label: 'Bullish'
            },
            {
                value: 'bearish',
                label: 'Bearish'
            }
        ]
    },
    [UnusualTradeCol.POP]: {
        type: 'list',
        sortTitle: 'Chance',
        filterFormatter: (value) => {
            const val = Number(value);
            return `Chance: ${val > 0 ? '>' : '<'}${Math.abs(val)}%`;
        },
        getFilterControlsFromUIFilters: (value) => ({
            columnName: UnusualTradeCol.POP,
            operator: QueryOp.BET,
            query:
                Number(value) < 0
                    ? { lower: '0', upper: String(Math.abs(Number(value)) / 100) }
                    : { lower: String(Number(value) / 100), upper: '1' }
        }),
        items: [
            {
                value: 'all',
                label: 'All'
            },
            {
                value: '-50',
                label: '< 50%'
            },
            {
                value: '50',
                label: '> 50%'
            },
            {
                value: '60',
                label: '> 60%'
            },
            {
                value: '70',
                label: '> 70%'
            },
            {
                value: '80',
                label: '> 80%'
            },
            {
                value: '90',
                label: '> 90%'
            }
        ]
    },
    [UnusualTradeCol.RELATIVE_SIZE]: {
        type: 'list',
        sortTitle: 'Unusualness',
        filterFormatter: () => 'Unusualness'
    },
    [UnusualTradeCol.PREMIUM]: {
        type: 'list',
        sortTitle: 'Premium',
        filterFormatter: (_value, label) => `Premium: ${label}`,
        getFilterControlsFromUIFilters: (value) => ({
            columnName: UnusualTradeCol.LESS_THAN_MILLION,
            operator: QueryOp.EQ,
            query: { lower: value === 'large' ? 'false' : 'true', upper: null }
        }),
        items: [
            {
                value: 'all',
                label: 'All'
            },
            {
                value: 'normal',
                label: 'Normal',
                description: '<1M'
            },
            {
                value: 'large',
                label: 'Large',
                description: '>1M'
            }
        ]
    },
    [UnusualTradeCol.TS]: {
        type: 'list',
        sortTitle: 'Time since',
        filterFormatter: () => `Time since`
    },
    [UnusualTradeCol.SIZE]: {
        type: 'list',
        sortTitle: 'Unusualness',
        filterFormatter: () => `Unusualness`
    }
};

export const tabsConfig: Array<PredefinedFiltersTab> = [
    {
        id: Tabs.SAFE_BETS,
        label: 'Safe Bets',
        tooltipText: 'Trades that market expects to be profitable. Mostly short trades deep out-of-money',
        defaultFilters: [
            {
                id: UnusualTradeCol.POP,
                value: '70'
            }
        ],
        defaultSorting: [{ id: UnusualTradeCol.POP, desc: true }]
    },
    {
        id: Tabs.MOST_UNUSUAL,
        label: 'Most Unusual',
        tooltipText: 'Trades where the absolute premium received is large, usually in the millions',
        defaultSorting: [{ id: UnusualTradeCol.RELATIVE_SIZE, desc: true }]
    },
    {
        id: Tabs.TOP_POSITION,
        label: 'Top Position',
        tooltipText:
            'Trades where the relative quantity of contracts takes up a large portion of existing open interest',
        defaultSorting: [{ id: UnusualTradeCol.PREMIUM, desc: true }]
    },
    {
        id: Tabs.LONG_SHOT,
        label: 'Long Shot',
        tooltipText: 'These are unusual trades we have identified ordered by the most recent',
        defaultFilters: [
            {
                id: UnusualTradeCol.POP,
                value: '-50'
            }
        ],
        defaultSorting: [{ id: UnusualTradeCol.POP, desc: false }]
    }
];
