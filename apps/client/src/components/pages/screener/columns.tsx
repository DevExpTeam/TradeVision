import { createColumnHelper } from '@tanstack/react-table';

import {
    TrendsAlertType,
    ScreenerCol,
    ScreenerRecord,
    TrendsAiVersion,
    TrendsAlertTypeV3,
    TrendsAlertTypeA0
} from '@optionswatch/common';
import { roundTo } from '@optionswatch/utils';

import { ReactComponent as StarsIcon } from '../../../../public/images/stars.svg';

import { ReactNode } from 'react';
import { Circle, CircleMinus, Triangle } from 'lucide-react';
import { cn } from '@optionswatch/client/utils/cn';
import { TWTooltipWrappedText } from '@optionswatch/client/ui/tooltip-wrapped-text';

const columnHelper = createColumnHelper<Partial<ScreenerRecord>>();
const moneyFormatter = Intl.NumberFormat('en', { notation: 'compact' });
export const getTrend = (type: TrendsAlertType, aiVersion: TrendsAiVersion) => trendsConfig[aiVersion]?.[type];

const trendsConfig: {
    [key in TrendsAiVersion]: {
        [key in Partial<TrendsAlertTypeV3 | TrendsAlertTypeA0>]?: { title: string; Icon: ReactNode; color: string };
    };
} = {
    [TrendsAiVersion.V3]: {
        [TrendsAlertTypeV3.BULL]: {
            title: 'Bullish',
            Icon: <Triangle size={16} className="fill-positive stroke-transparent" />,
            color: 'text-positive'
        },
        [TrendsAlertTypeV3.BEAR]: {
            title: 'Bearish',
            Icon: <Triangle size={16} className="fill-negative stroke-transparent rotate-180" />,
            color: 'text-negative'
        }
    },
    [TrendsAiVersion.A0]: {
        [TrendsAlertTypeA0.BUY]: {
            title: 'Bullish',
            Icon: <Triangle size={16} className="fill-positive stroke-transparent" />,
            color: 'text-positive'
        },
        [TrendsAlertTypeA0.BUY_MINUS]: {
            title: 'Hold',
            Icon: <Circle size={16} className="fill-positive/60 stroke-transparent" />,
            color: 'text-positive/60'
        },
        [TrendsAlertTypeA0.NEUTRAL]: {
            title: 'Neutral',
            Icon: <CircleMinus size={16} className="stroke-gray-500" />,
            color: 'text-gray-500'
        },
        [TrendsAlertTypeA0.EXIT_MINUS]: {
            title: 'Neutral',
            Icon: <CircleMinus size={16} className="stroke-gray-500" />,
            color: 'text-gray-500'
        },
        [TrendsAlertTypeA0.EXIT]: {
            title: 'Bearish',
            Icon: <Triangle size={16} className="fill-negative stroke-transparent rotate-180" />,
            color: 'text-negative'
        }
    }
};

export const getColumns = (trendsAiVersion: TrendsAiVersion) => {
    return [
        columnHelper.accessor(ScreenerCol.ID, {
            header: 'Ticker',
            cell: ({ getValue, row }) => {
                return (
                    <div className="flex items-center gap-2 w-full max-w-[20vw] min-w-[300px] relative max-mobile:w-[35vw] max-mobile:min-w-[unset] max-mobile:max-w-[unset]">
                        <div className="flex items-center justify-center py-[3px] px-4 min-w-[72px] rounded-[5px] bg-gray-900 max-mobile:px-2.5 max-mobile:max-w-[60px] max-mobile:min-w-[60px]">
                            <p className="font-medium text-sm">{getValue()}</p>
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
            enableColumnFilter: true,
            enableGlobalFilter: true,
            meta: {
                cellSearch: true
            }
        }),
        columnHelper.accessor(ScreenerCol.TREND_ALERT_TYPE, {
            header: () => (
                <span className="flex items-center gap-1 text-white">
                    <StarsIcon className="text-white" />
                    TrendsAI
                </span>
            ),
            cell: ({ getValue }) => {
                const trendType = getValue() as TrendsAlertType;
                if (typeof trendType === 'number' && trendsAiVersion && trendsConfig[trendsAiVersion]?.[trendType]) {
                    const trend = getTrend(trendType, trendsAiVersion);
                    return (
                        <div className="flex gap-1 items-center">
                            {trend?.Icon}
                            <p className={cn('text-sm', trend?.color ?? 'text-white')}>{trend?.title}</p>
                        </div>
                    );
                } else {
                    return (
                        <div className="flex gap-1 items-center">
                            <CircleMinus size={16} className="stroke-gray-500" />
                            <p className="text-sm text-gray-500">N/A</p>
                        </div>
                    );
                }
            },
            enableColumnFilter: true,
            enableGlobalFilter: false
        }),
        columnHelper.accessor(ScreenerCol.MARKET_CAP, {
            header: 'M/Cap',
            cell: ({ getValue }) => <p className="text-sm text-end">{moneyFormatter.format(Number(getValue()))}</p>,
            enableColumnFilter: true,
            enableGlobalFilter: false
        }),
        columnHelper.accessor(ScreenerCol.STOCK_PRICE, {
            header: 'Last',
            cell: ({ getValue }) => <p className="text-sm text-end">{`$${getValue()}`}</p>,
            filterFn: 'customFilter' as any,
            enableColumnFilter: true,
            enableGlobalFilter: false
        }),
        columnHelper.accessor(ScreenerCol.PERCENT_CHANGE, {
            header: 'Change',
            cell: ({ getValue }) => {
                const value = getValue();
                const isPositive = Number(value) > 0;
                return value ? (
                    <p className={cn('text-sm text-end', isPositive ? 'text-positive' : 'text-negative')}>{`${
                        isPositive ? '+' : ''
                    }${value}%`}</p>
                ) : (
                    <p className="text-sm text-end">-</p>
                );
            },
            filterFn: 'customFilter' as any,
            enableColumnFilter: true,
            enableGlobalFilter: false
        }),
        columnHelper.accessor(ScreenerCol.STD_DEV, {
            header: 'Std.Dev',
            cell: ({ getValue }) => {
                const value = getValue();
                const isPositive = Number(value) > 0;
                const isNull = value === null;
                return (
                    <p
                        className={cn(
                            'text-sm text-end',
                            !isNull && value !== 0 && (isPositive ? 'text-positive' : 'text-negative')
                        )}
                    >
                        {isNull ? '-' : `${isPositive ? '+' : ''}${value}`}
                    </p>
                );
            },
            enableColumnFilter: true,
            enableGlobalFilter: false,
            filterFn: 'customFilter' as any
        }),
        columnHelper.accessor(ScreenerCol.DAYS_FROM_NEXT_EARNINGS, {
            header: 'Next Earn',
            cell: ({ getValue }) => {
                const value = getValue();

                return <p className="flex items-center gap-1 justify-end text-sm text-end">{value ?? '-'}</p>;
            },
            filterFn: 'customFilter' as any,
            enableColumnFilter: true,
            enableGlobalFilter: false
        }),
        columnHelper.accessor(ScreenerCol.DAYS_FROM_NEXT_DIV, {
            header: 'Next Div',
            cell: ({ getValue }) => {
                const value = getValue();

                return <p className="flex items-center gap-1 justify-end text-sm text-end">{value ?? '-'}</p>;
            },
            filterFn: 'customFilter' as any,
            enableColumnFilter: true,
            enableGlobalFilter: false
        }),
        columnHelper.accessor(ScreenerCol.DAYS_FROM_LAST_EARNINGS, {
            header: 'Last Earn',
            cell: ({ getValue }) => <p className="text-sm text-end">{getValue() ?? '-'}</p>,
            filterFn: 'customFilter' as any,
            enableColumnFilter: true,
            enableGlobalFilter: false
        }),
        columnHelper.accessor(ScreenerCol.BETA, {
            header: 'Beta',
            cell: ({ getValue }) => {
                const value = getValue();
                return <p className="text-sm text-end">{value ? roundTo(value, 1) : '-'}</p>;
            },
            filterFn: 'customFilter' as any,
            enableColumnFilter: true,
            enableGlobalFilter: false
        }),
        columnHelper.accessor(ScreenerCol.IV_PERCENTILE, {
            header: 'Options IV %',
            cell: ({ getValue, row }) => {
                const value = getValue();
                return (
                    <p className="text-sm text-end">
                        {!row.original[ScreenerCol.HAS_OPTIONS] && 'N/A'}
                        {!!row.original[ScreenerCol.HAS_OPTIONS] && (value !== undefined ? `${getValue()}%` : '-')}
                    </p>
                );
            },
            filterFn: 'customFilter' as any,
            enableColumnFilter: true,
            enableGlobalFilter: false
        }),
        columnHelper.accessor(ScreenerCol.OPTIONS_VOL, {
            header: 'Options Vol',
            cell: ({ getValue, row }) => {
                return (
                    <p className="text-sm text-end">
                        {!row.original[ScreenerCol.HAS_OPTIONS] && 'N/A'}
                        {!!row.original[ScreenerCol.HAS_OPTIONS] && moneyFormatter.format(Number(getValue()))}
                    </p>
                );
            },
            filterFn: 'customFilter' as any,
            enableColumnFilter: true,
            enableGlobalFilter: false
        }),
        columnHelper.accessor(ScreenerCol.PUT_CALL_OPTIONS_RATIO, {
            header: 'Options Put:Call',
            cell: ({ getValue, row }) => {
                const value = getValue();
                const isPositive = Number(value) < 1;
                return (
                    <p
                        className={cn(
                            'text-sm text-end',
                            !row.original[ScreenerCol.HAS_OPTIONS] || value === 0
                                ? ''
                                : isPositive
                                ? 'text-positive'
                                : 'text-negative'
                        )}
                    >
                        {!row.original[ScreenerCol.HAS_OPTIONS] && 'N/A'}
                        {!!row.original[ScreenerCol.HAS_OPTIONS] && `${getValue() ?? '-'}`}
                    </p>
                );
            },
            filterFn: 'customFilter' as any,
            enableColumnFilter: true,
            enableGlobalFilter: false
        }),
        columnHelper.accessor(ScreenerCol.OI, {
            header: 'Options OI',
            cell: ({ getValue, row }) => (
                <p className="text-sm text-end">
                    {!row.original[ScreenerCol.HAS_OPTIONS] && 'N/A'}
                    {!!row.original[ScreenerCol.HAS_OPTIONS] && moneyFormatter.format(Number(getValue()))}
                </p>
            ),
            filterFn: 'customFilter' as any,
            enableColumnFilter: true,
            enableGlobalFilter: false
        }),
        columnHelper.accessor(ScreenerCol.SUPPORT, {
            header: 'Support',
            cell: ({ getValue }) => <p className="text-sm text-end">{getValue() ?? '-'}</p>,
            enableColumnFilter: false,
            enableGlobalFilter: false,
            enableSorting: false
        }),
        columnHelper.accessor(ScreenerCol.RESISTANCE, {
            header: 'Resistance',
            cell: ({ getValue }) => <p className="text-sm text-end">{getValue() ?? '-'}</p>,
            enableColumnFilter: false,
            enableGlobalFilter: false,
            enableSorting: false
        }),
        columnHelper.accessor(ScreenerCol.SECTOR, {
            header: 'Sector',
            cell: ({ getValue }) => <p className="text-sm text-end">{getValue() ?? '-'}</p>,
            enableColumnFilter: false,
            enableGlobalFilter: false,
            enableSorting: false
        })
    ];
};
