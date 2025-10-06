import { tradeDetailLastPricesAtom } from '@optionswatch/client/atom/trades';
import { Trade, TradeCol, TradeRecord } from '@optionswatch/common';
import {
    brokerLacksTimeInformation,
    calculateCostBasis,
    calculateTradePNL,
    getOptionSymbol
} from '@optionswatch/utils';
import { createColumnHelper } from '@tanstack/react-table';
import { useAtomValue } from 'jotai';
import moment from 'moment';
import { colorCurrency, unixAsNYCTime } from '../../util';
import { Spinner } from '@optionswatch/client/ui';

const columnHelper = createColumnHelper<TradeRecord>();
export const moneyFormatter = Intl.NumberFormat('en', { notation: 'compact' });

export const columns = [
    columnHelper.accessor(TradeCol.SYMBOL, {
        header: 'Symbol',
        enableColumnFilter: false,
        enableGlobalFilter: true,
        meta: {
            cellSearch: true
        }
    }),
    columnHelper.accessor(TradeCol.TS, {
        header: 'Time',
        cell: ({ getValue, row }) => {
            const value = getValue();
            if (!value) return '';
            const ts = brokerLacksTimeInformation(row.original.broker) ? value * 1000 : unixAsNYCTime(value) * 1000;
            const formattedTime = new Date(ts).toLocaleString(undefined, {
                day: '2-digit',
                month: 'long',
                year: 'numeric'
            });

            return (
                <span className="v-flex">
                    <span>{formattedTime}</span>
                    <span>{moment(ts).fromNow()}</span>
                </span>
            );
        }
    }),
    columnHelper.accessor((row) => row, {
        id: 'unrealized',
        header: 'Unrealized P&L',
        cell: ({ row }) => {
            // eslint-disable-next-line react-hooks/rules-of-hooks
            const { data: lastPrices, isLoading } = useAtomValue(tradeDetailLastPricesAtom);

            if (isLoading) {
                return <Spinner size={20} />;
            }

            const symbols = row.original.executions.map((e) => getOptionSymbol(e) ?? e.symbol);
            if (symbols.reduce((cnt, sym) => (!lastPrices[sym!] ? cnt + 1 : cnt), 0)) {
                return <span className="text-[13px] opacity-75">No Data</span>;
            }

            const [, unrealized] = calculateTradePNL(row.original as unknown as Trade, lastPrices);
            const cost = calculateCostBasis(row.original.executions);

            const [formattedValue, color] = colorCurrency(unrealized);
            return (
                <div className="group v-flex" data-direction={color}>
                    <span className="text-price-group">{formattedValue}</span>
                    <span className="text-price-group text-xs">{`${((unrealized / Math.abs(cost)) * 100).toFixed(
                        2
                    )}%`}</span>
                </div>
            );
        },
        enableColumnFilter: true,
        enableGlobalFilter: true,
        filterFn: 'customFilter' as any
    }),
    columnHelper.accessor((row) => row, {
        id: 'realized',
        header: 'Realized P&L',
        cell: ({ row }) => {
            const [realized] = calculateTradePNL(row.original as unknown as Trade, undefined);
            const cost = calculateCostBasis(row.original.executions);

            const [formattedValue, color] = colorCurrency(realized);
            return (
                <div className="group v-flex" data-direction={color}>
                    <span className="text-price-group">{formattedValue}</span>
                    <span className="text-price-group text-xs">{`${((realized / Math.abs(cost)) * 100).toFixed(
                        2
                    )}%`}</span>
                </div>
            );
        },
        enableColumnFilter: true,
        enableGlobalFilter: true,
        filterFn: 'customFilter' as any
    })
];
