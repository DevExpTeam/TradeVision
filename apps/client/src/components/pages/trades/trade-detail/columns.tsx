import { Broker, Execution } from '@optionswatch/common';
import { accounting, brokerLacksTimeInformation } from '@optionswatch/utils';
import { createColumnHelper } from '@tanstack/react-table';
import { colorCurrency, unixAsNYCTime } from '../util';

export interface ExecutionRecord extends Execution {
    strategy?: string;
    side?: string;
    contractPrice?: number;
    lastPrice?: number;
    broker?: Broker;
    subRows?: ExecutionRecord[];
    realizedPNL?: number;
    unrealizedPNL?: number;
    costBasis?: number;
}

const columnHelper = createColumnHelper<ExecutionRecord>();

export const columns = [
    columnHelper.accessor('ts', {
        header: 'Execution Time',
        cell: ({ getValue, row }) => {
            const value = getValue();
            if (!value) return '';
            const noTimeData = brokerLacksTimeInformation(row.original.broker!);
            const ts = noTimeData ? value * 1000 : unixAsNYCTime(value) * 1000;

            const timeFormat: Intl.DateTimeFormatOptions = noTimeData
                ? {}
                : {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit'
                  };

            const formattedTime = new Date(ts).toLocaleString(undefined, {
                ...timeFormat,
                day: '2-digit',
                // dateStyle: 'short'
                month: 'numeric',
                year: 'numeric'
            });

            return `${formattedTime}`;
        }
    }),
    columnHelper.accessor('symbol', {
        header: 'Symbol',
        cell: ({ row }) => {
            // if this contains subrows, then it's an accordion (all the formatting has already been done)
            if (row.original.subRows) return row.original.optionSymbol;
            if (row.original.optionSymbol) {
                const pieces = row.original.optionSymbol.split(' ');

                return `${pieces.slice(0, 3).join(' ')} ${pieces[3] == 'C' ? 'CALL' : 'PUT'} ${pieces.slice(4)}`;
            }
            return row.original.symbol;
        }
    }),
    columnHelper.accessor('strategy', {
        header: 'Strategy',
        cell: ({ row }) => {
            if (!row.original.strategy) return <span className="text-center">–</span>;

            // TODO
            //
            // if custom strategy, throw away the id and just write "Custom Strategy"?
            //

            const finalStrategyString = row.original.strategy.includes('-')
                ? 'Custom'
                : row.original.strategy.slice(0, -2);

            return (
                <div
                    style={{ borderRadius: 1, backgroundColor: 'rgba(70, 122, 254, 0.4)' }}
                    className="inline-flex items-center"
                >
                    <span className="text-[13px] px-2 text-white/90 text-center">{finalStrategyString}</span>
                </div>
            );
        }
    }),

    columnHelper.accessor('side', {
        header: 'Side',
        cell: ({ row }) => {
            if (row.original.subRows) {
                return null;
                // const totalQuantity = row.original.subRows.reduce((acc, curr) => acc + curr.quantity, 0);
                // return totalQuantity > 0 ? 'Buy' : totalQuantity < 0 ? 'Sell' : 'Neutral';
            }
            return row.original.quantity! > 0 ? 'Buy' : 'Sell';
        }
    }),
    columnHelper.accessor('quantity', {
        header: 'Quantity',
        cell: ({ getValue, row }) => (row.original.subRows ? null : getValue())
    }),
    columnHelper.accessor('contractPrice', {
        header: 'Price Per',
        cell: ({ row }) =>
            row.original.subRows ? null : `$ ${Math.abs(row.original.price / row.original.quantity).toFixed(2)}`
    }),
    columnHelper.accessor('price', {
        header: 'Cost Basis',
        cell: ({ getValue, row }) => {
            return accounting(row.original.subRows ? -row.original.costBasis! : -getValue());
        }
    }),
    columnHelper.accessor('unrealizedPNL', {
        header: 'Unrealized P&L',
        cell: ({ getValue, row }) => {
            if (row.original.subRows == undefined) return;
            const value = getValue();
            if (Number.isNaN(value)) {
                return <span className="text-[13px] opacity-75">No Data</span>;
            }

            if (!value) return;
            const [formattedValue, color] = colorCurrency(value);
            return (
                <div data-direction={color} className="group v-flex">
                    <span className="text-sm text-price-group">{formattedValue}</span>
                    <span className="text-xs text-price-group">{`${(
                        (value / Math.abs(row.original.costBasis!)) *
                        100
                    ).toFixed(2)}%`}</span>
                </div>
            );
        }
    }),
    columnHelper.accessor('realizedPNL', {
        header: 'Realized P&L',
        cell: ({ getValue, row }) => {
            if (row.original.subRows == undefined) return;
            const value = getValue();
            if (!value) return;
            const [formattedValue, color] = colorCurrency(value);
            return (
                <div data-direction={color} className="group v-flex">
                    <span className="text-sm text-price-group">{formattedValue}</span>
                    <span className="text-xs text-price-group">{`${(
                        (value / Math.abs(row.original.costBasis!)) *
                        100
                    ).toFixed(2)}%`}</span>
                </div>
            );
        }
    })
    // columnHelper.accessor('commission', {
    //     header: 'Commission',
    //     cell: ({ getValue }) => {
    //         const [formattedValue] = colorCurrency(getValue());
    //         return <Typography>{formattedValue}</Typography>;
    //     }
    // })
];
