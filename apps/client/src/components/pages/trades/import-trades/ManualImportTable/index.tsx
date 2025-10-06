import {
    getCoreRowModel,
    getFacetedMinMaxValues,
    getFacetedRowModel,
    getFacetedUniqueValues,
    useReactTable
} from '@tanstack/react-table';
import { useAtom, useAtomValue } from 'jotai';
import moment from 'moment';
import { FC, useCallback, useEffect, useState } from 'react';

import { createTradesBulkMAtom, createWatchlistAfterImportAtom } from '@optionswatch/client/atom/trades';
import { Broker, ManualExecution, ManualExecutionCol, TABLE_FIELDS, TableMeta } from '@optionswatch/common';
import { validateField } from '@optionswatch/utils';
import { columns } from './columns';

import { GenericTable } from '@optionswatch/client/components/common/table';

import { useWatchlists } from '@optionswatch/client/hooks/useWatchlists';
import { Spinner, TWButton, TWTooltip, TWTooltipContent, TWTooltipTrigger, useToast } from '@optionswatch/client/ui';
import { clsx } from 'clsx';
import { CircleHelp, Plus } from 'lucide-react';

const TRADES_LOCAL_STORAGE_KEY = 'manual-trade-execution';

const defaultExecution: ManualExecution = {
    id: '1',
    symbol: '',
    date: '',
    action: 'buy',
    quantity: 0,
    price: 0,
    commission: 0
};

interface IProps {
    onClose: () => void;
}

export const ManualImportTable: FC<IProps> = ({ onClose }) => {
    const { toast } = useToast();
    const { mutate: createTradesBulk, status } = useAtomValue(createTradesBulkMAtom);
    const [createWatchlistAfterImport] = useAtom(createWatchlistAfterImportAtom);
    const { ableToCreateWatchlist, createWatchlist, addItems } = useWatchlists();

    const [data, setData] = useState(
        localStorage.getItem(TRADES_LOCAL_STORAGE_KEY)?.length
            ? JSON.parse(localStorage.getItem(TRADES_LOCAL_STORAGE_KEY) as string)
            : [defaultExecution]
    );

    const [executionErrors, setExecutionErrors] = useState<TableMeta['errors']>({});

    const addNewExecution = useCallback(() => {
        setData((prev) => {
            const newData = [...prev, { ...defaultExecution, id: String(Number(prev[prev.length - 1].id) + 1) }];
            localStorage.setItem(TRADES_LOCAL_STORAGE_KEY, JSON.stringify(newData));
            return newData;
        });
    }, [defaultExecution]);

    const onImport = useCallback(() => {
        const errors: typeof executionErrors = {};

        data.forEach((execution) => {
            const err = {};

            TABLE_FIELDS.forEach((field) => {
                const fieldError = validateField(field, execution);
                if (fieldError) {
                    err[field] = fieldError;
                }
            });

            if (Object.keys(err).length) {
                errors[execution.id] = err;
            }
        });

        if (!Object.keys(errors).length) {
            setExecutionErrors({});
            const executions = data.map(({ action, id, date, ...item }) => {
                const quantity = Math.abs(item.quantity) * (action === 'sell' ? -1 : 1);
                const price = Math.abs(item.price) * -quantity;

                return {
                    ...item,
                    ts: moment.tz(date, 'America/New_York').unix(),
                    price,
                    quantity,
                    commission: item.commission ? Math.abs(item.commission) : 0
                };
            });
            createTradesBulk({
                executions,
                filter: null,
                broker: Broker.MANUAL_ENTRY,
                onSuccess: async (data) => {
                    toast({
                        title: 'Trades Imported',
                        description: data
                    });
                    onClose();
                    localStorage.setItem(TRADES_LOCAL_STORAGE_KEY, '');

                    if (createWatchlistAfterImport && ableToCreateWatchlist) {
                        const watchlistName = `${moment()
                            .tz(moment.tz.guess().toString())
                            .format('YYYY-MM-DD')} manual import`;
                        const newWatchlist = await createWatchlist(watchlistName);
                        if (newWatchlist?.id) {
                            addItems({
                                id: newWatchlist.id,
                                tickerString: [...new Set(executions.map(({ symbol }) => symbol))].join(','),
                                onSuccess: () =>
                                    setTimeout(
                                        () =>
                                            toast({
                                                title: 'Watchlist Created',
                                                description: `"${watchlistName}" created with imported trade tickers.`
                                            }),
                                        2000
                                    )
                            });
                        }
                    }
                }
            });
        } else {
            setExecutionErrors(errors);
        }
    }, [data, validateField]);

    const onCellChange: TableMeta['onCellChange'] = useCallback(
        (id, cellName, value) => {
            setData((prev) => {
                const newData = [...prev];

                const rowIndex = newData.findIndex((row) => row.id === id);

                if (rowIndex !== -1) {
                    const newRow = { ...prev[rowIndex] };
                    newRow[cellName] = value;
                    newData.splice(rowIndex, 1, newRow);

                    setExecutionErrors((prev) => {
                        const newErrors = { ...prev };
                        if (newErrors[newRow.id]?.[cellName]) {
                            delete newErrors[newRow.id][cellName];
                        }

                        return newErrors;
                    });
                }
                localStorage.setItem(TRADES_LOCAL_STORAGE_KEY, JSON.stringify(newData));
                return newData;
            });
        },
        [setData, setExecutionErrors]
    );

    const onRowRemove: TableMeta['onRowRemove'] = useCallback(
        (executionId) => {
            setData((prev) => {
                const newData = [...prev];
                const rowIndex = newData.findIndex((row) => row.id === executionId);

                if (rowIndex !== -1 && newData.length > 1) {
                    const removedRow = newData.splice(rowIndex, 1);
                    if (removedRow[0].id) {
                        setExecutionErrors((prev) => {
                            const newErrors = { ...prev };
                            delete newErrors[removedRow[0].id];
                            return newErrors;
                        });
                    }
                }
                localStorage.setItem(TRADES_LOCAL_STORAGE_KEY, JSON.stringify(newData));
                return newData;
            });
        },
        [setData, setExecutionErrors]
    );

    const table = useReactTable({
        data,
        columns,
        getCoreRowModel: getCoreRowModel(),
        getFacetedRowModel: getFacetedRowModel(),
        getFacetedUniqueValues: getFacetedUniqueValues(),
        getFacetedMinMaxValues: getFacetedMinMaxValues(),
        enableSortingRemoval: false,
        manualFiltering: true,
        manualSorting: true,
        meta: {
            onCellChange,
            onRowRemove,
            errors: executionErrors,
            setExecutionErrors
        }
    });

    useEffect(() => {
        const onKeyDown = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                addNewExecution();
            }
        };
        document.addEventListener('keydown', onKeyDown);

        return () => document.removeEventListener('keydown', onKeyDown);
    }, [addNewExecution]);

    return (
        <div
            className={clsx(
                'v-flex gap-4 overflow-y-auto h-full',
                '[&_thead]:[&_tr]:[&_th]:last-of-type:border-r [&_thead]:[&_tr]:[&_th]:last-of-type:border-gray-700',
                '[&_thead]:[&_tr]:[&_th]:first-of-type:border-r [&_thead]:[&_tr]:[&_th]:first-of-type:border-gray-700',
                '[&_thead]:[&_tr]:[&_th]:bg-gray-700',
                '[&_tbody]:[&_tr]:hover:bg-gray-800',
                '[&_tbody]:[&_tr]:[&_td]:p-0 [&_tbody]:[&_tr]:[&_td]:border-b [&_tbody]:[&_tr]:[&_td]:border-l [&_tbody]:[&_tr]:[&_td]:border-gray-700',
                '[&_tbody]:[&_tr]:[&_td]:last-of-type:border-r [&_tbody]:[&_tr]:[&_td]:last-of-type:border-gray-700 [&_tbody]:[&_tr]:[&_td]:last-of-type:border-l-0 [&_tbody]:[&_tr]:[&_td]:last-of-type:p-0',
                '[&_tbody]:[&_tr]:[&_td]:first-of-type:p-0',
                '[&_.optionSymbol]:min-w-[220px]'
            )}
        >
            <div className="flex items-center self-end gap-4">
                <TWTooltip>
                    <TWTooltipTrigger>
                        <CircleHelp className="w-5 h-5 stroke-gray-500" />
                    </TWTooltipTrigger>
                    <TWTooltipContent side="bottom" className="gap-1 py-3">
                        <span>
                            <b>Arrows</b> - for navigation
                        </span>
                        <span>
                            <b>Ctrl/Cmd + Enter</b> - add execution row
                        </span>
                    </TWTooltipContent>
                </TWTooltip>
                <TWButton variant="primaryNew" className="font-medium text-sm" onClick={addNewExecution}>
                    <Plus className="w-4 h-4 stroke-2" />
                    Add Execution
                </TWButton>
            </div>
            <GenericTable<ManualExecution, ManualExecutionCol>
                isFetching={false}
                isRefetching={false}
                // action field is undefined for some reasons
                // @ts-ignore
                table={table}
                filterOptions={{}}
                setOpenedRow={() => {}}
                totalMatches={data.length}
                noTickerText="No executions"
                useLoader={false}
                columnsTooltips={{}}
            />
            <TWButton
                variant="primaryNew"
                className="w-96 self-center py-3 h-12"
                disabled={status === 'pending'}
                onClick={onImport}
            >
                {status === 'pending' ? <Spinner className="stroke-white" /> : 'Import'}
            </TWButton>
        </div>
    );
};
