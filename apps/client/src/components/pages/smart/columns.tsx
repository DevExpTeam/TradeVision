import { createColumnHelper } from '@tanstack/react-table';
import { getSentiment, premiumFormatter } from './config';
import moment from 'moment';
import { UnusualTradeCol, UnusualTradeRecord, UnusualTradeSentiment } from '@optionswatch/common';
import { ProgressBox } from './ProgressBox';
import { formatPercentageValue } from '@optionswatch/utils';
import { PROGRESS_BAR_GRADIENT } from '@optionswatch/client/components/pages/smart/contants';
import { TWTooltipWrappedText } from '@optionswatch/client/ui/tooltip-wrapped-text';
import { cn } from '@optionswatch/client/utils/cn';
import { TrendingUp } from 'lucide-react';

const columnHelper = createColumnHelper<Partial<UnusualTradeRecord>>();

export const columns = [
    columnHelper.accessor(UnusualTradeCol.TICKER, {
        header: 'Ticker',
        cell: ({ getValue, row }) => {
            const sentiment = getSentiment(row?.original?.sentiment as UnusualTradeSentiment);
            return (
                <div className="flex items-center gap-2 w-full max-w-[20vw] min-w-[300px] relative max-mobile:w-[35vw] max-mobile:min-w-[unset] max-mobile:max-w-[unset]">
                    <div className="flex items-center justify-center py-[3px] px-4 min-w-[72px] rounded-[5px] bg-gray-900 max-mobile:px-2.5 max-mobile:max-w-[60px] max-mobile:min-w-[60px]">
                        <p
                            className={cn(
                                'font-medium text-sm',
                                sentiment === 'bullish' ? 'text-positive' : 'text-negative'
                            )}
                        >
                            {getValue()}
                        </p>
                    </div>
                    {row.original.name && (
                        <TWTooltipWrappedText
                            text={row.original.name}
                            className="overflow-hidden text-start text-sm whitespace-nowrap text-ellipsis w-full block"
                        />
                    )}
                </div>
            );
        },
        enableColumnFilter: false,
        enableGlobalFilter: true,
        meta: {
            cellSearch: true
        }
    }),
    columnHelper.accessor(UnusualTradeCol.EXPIRATION, {
        header: 'Expiration',
        cell: ({ getValue }) => <p className="text-sm">{moment.utc(getValue()).format('YYYY-MM-DD')}</p>,
        enableColumnFilter: true,
        enableGlobalFilter: true,
        filterFn: 'customFilter' as any,
        enableMultiSort: true
    }),
    columnHelper.accessor(UnusualTradeCol.TRADE, {
        header: 'Trade, $',
        cell: ({ getValue }) => <p className="text-sm">{getValue()}</p>,
        enableColumnFilter: false,
        enableGlobalFilter: false
    }),
    columnHelper.accessor(UnusualTradeCol.SENTIMENT, {
        header: 'Sentiment',
        cell: ({ getValue }) => {
            const value = getSentiment(getValue() as UnusualTradeSentiment);
            return (
                <div className={cn('flex items-center gap-1')}>
                    <TrendingUp
                        size={16}
                        className={cn(value === 'bearish' ? 'stroke-negative rotate-180' : 'stroke-positive')}
                    />
                    <p className="text-sm">{value}</p>
                </div>
            );
        },
        filterFn: 'customFilter' as any,
        enableColumnFilter: true,
        enableGlobalFilter: true
    }),
    columnHelper.accessor(UnusualTradeCol.LAST_PRICE, {
        header: 'Ticker price, $',
        cell: ({ getValue }) => <p className="text-sm text-end">{`$${(getValue() as number)?.toFixed(2) || '-'}`}</p>,
        filterFn: 'customFilter' as any,
        enableColumnFilter: true,
        enableGlobalFilter: true
    }),
    columnHelper.accessor(UnusualTradeCol.STRIKE, {
        header: 'Strike, $',
        cell: ({ getValue }) => <p className="text-sm text-end">{`$${(getValue() || 0).toFixed(2)}`}</p>,
        enableColumnFilter: true,
        enableGlobalFilter: true,
        filterFn: 'customFilter' as any,
        enableMultiSort: true
    }),
    columnHelper.accessor(UnusualTradeCol.POP, {
        header: 'Chance, %',
        cell: ({ getValue }) => {
            return <p className="text-sm text-end">{formatPercentageValue(getValue())}</p>;
        },
        filterFn: 'customFilter' as any,
        enableColumnFilter: true,
        enableGlobalFilter: true
    }),
    columnHelper.accessor(UnusualTradeCol.PREMIUM, {
        header: 'Premium',
        cell: ({ getValue }) => (
            <p className="text-sm text-end">{`$${premiumFormatter.format(getValue() as number)}`}</p>
        ),
        filterFn: 'customFilter' as any,
        enableColumnFilter: true,
        enableGlobalFilter: true
    }),
    columnHelper.accessor(UnusualTradeCol.TS, {
        header: 'Time Since',
        cell: ({ getValue }) => (
            <p className="text-sm text-gray-500 lowercase">
                {moment((getValue() ?? 0) * 1000)
                    .tz('America/New_York')
                    .fromNow()}
            </p>
        ),
        enableColumnFilter: true,
        enableGlobalFilter: true
    }),
    columnHelper.accessor(UnusualTradeCol.RELATIVE_SIZE, {
        header: 'Unusualness',
        cell: ({ getValue }) => <ProgressBox gradient={PROGRESS_BAR_GRADIENT} size={getValue() as number} />,
        filterFn: 'customFilter' as any,
        enableColumnFilter: true,
        enableGlobalFilter: true
    })
];
