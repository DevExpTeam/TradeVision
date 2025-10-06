import {
    openTradesFilterAtom,
    tradesGlobalFilterAtom,
    tradesQAtom,
    tradesSettingVersion,
    tradesSettingsAtom
} from '@optionswatch/client/atom/trades';
import { IFilterOption } from '@optionswatch/client/components/common/table/config';
import {
    FilterControl,
    FormatterValue,
    INumValueFilter,
    QueryOp,
    SortDir,
    TradeCol,
    TradeRecord,
    UIFilter
} from '@optionswatch/common';
import {
    ColumnFiltersState,
    SortingState,
    flexRender,
    getCoreRowModel,
    getSortedRowModel,
    useReactTable
} from '@tanstack/react-table';
import { useAtom, useAtomValue } from 'jotai';
import router from 'next/router';
import { useEffect, useMemo, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import { columns } from './columns';
import { Switcher } from '../../../../common/switcher';
import { Spinner } from '@optionswatch/client/ui';

const filterOptions: {
    [key in keyof Partial<TradeRecord>]: IFilterOption<FormatterValue, TradeCol>;
} = {
    [TradeCol.TS]: {
        type: 'list',
        sortTitle: 'Time',
        filterFormatter: () => 'Time'
    },
    [TradeCol.PNL]: {
        type: 'numValue',
        sortTitle: 'P&L',
        getFilterControlsFromUIFilters: (value) => {
            const { inputValue, filterType } = value as INumValueFilter;

            return {
                columnName: TradeCol.PNL,
                operator: filterType,
                query: { lower: String(inputValue), upper: null }
            };
        },
        filterFormatter: (value) => {
            const { filterType, inputValue } = value as INumValueFilter;
            return `P&L: ${filterType === QueryOp.GTE ? '>=' : '<='}$${inputValue}`;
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
    }
};

export default function DashboardTable() {
    const { data, isFetching, isRefetching, fetchNextPage } = useAtomValue(tradesQAtom);
    // const trades = useMemo(() => (data && data.length > 0 ? data : []), [data]);

    const trades = useMemo(() => {
        const page = data?.pages?.flatMap((page) => page.data);
        if (!page) return [];
        return page.map((trade) => ({ ...trade, executions: trade.executions.toSorted((a, b) => a.ts - b.ts) }));
    }, [data]);
    const totalMatches = useMemo(() => data?.pages?.[0]?.total ?? 0, [data]);

    const openFilter = useAtomValue(openTradesFilterAtom);

    const finalColumns = useMemo(
        () => (openFilter ? columns : columns.filter((c) => c.id != 'unrealized')),
        [columns, openFilter]
    );

    const [isOpen, setIsOpen] = useAtom(openTradesFilterAtom);

    const [tradesSettings, setTradesSettings] = useAtom(tradesSettingsAtom);
    const [globalFilter, setGlobalFilter] = useAtom(tradesGlobalFilterAtom);

    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>(tradesSettings.uiFilters || []);
    const [sorting, setSorting] = useState<SortingState>(
        tradesSettings.sort?.length
            ? [{ id: tradesSettings.sort[0].field, desc: tradesSettings.sort[0].direction === SortDir.DESC }]
            : []
    );

    // const renderAdornment = useCallback(
    //     (row: Row<Partial<TradeRecord>>, cell: Cell<Partial<TradeRecord>, unknown>, hoveredRowId: string | null) => {
    //         return (
    //             cell.column.id === TradeCol.PNL && (
    //                 <DeleteIconWrapper
    //                     isVisible={hoveredRowId === row.id}
    //                     onClick={(e) => {
    //                         e.stopPropagation();
    //                         if (row.original.id) {
    //                             deleteTradeById({ tradeId: row.original.id });
    //                         }
    //                     }}
    //                 >
    //                     <CloseIcon />
    //                 </DeleteIconWrapper>
    //             )
    //         );
    //     },
    //     []
    // );

    // sync frontend and backend filters
    useEffect(() => {
        const filterControls: FilterControl<TradeCol>[] = [];

        if (globalFilter?.length) {
            filterControls.push({
                columnName: TradeCol.SYMBOL,
                operator: QueryOp.IN,
                query: { lower: globalFilter?.join(',') ?? null, upper: null }
            });
        }

        columnFilters.forEach((filter) => {
            const { id, value } = filter as UIFilter<TradeCol>;

            const filterControl = filterOptions[id]?.getFilterControlsFromUIFilters?.(value);

            if (filterControl) {
                filterControls.push(filterControl);
            }
        });

        setTradesSettings({
            filterControls,
            uiFilters: columnFilters as Array<UIFilter<TradeCol>>,
            globalFilter,
            sort: sorting.length
                ? [{ field: sorting[0].id as TradeCol, direction: sorting[0].desc ? SortDir.DESC : SortDir.ASC }]
                : [],
            version: tradesSettingVersion
        });
    }, [columnFilters, globalFilter, sorting, tradesSettingVersion]);

    const table = useReactTable({
        data: trades,
        state: {
            sorting,
            columnFilters,
            globalFilter
        },
        onSortingChange: setSorting,
        columns: finalColumns,
        getCoreRowModel: getCoreRowModel(),
        onGlobalFilterChange: setGlobalFilter,
        getSortedRowModel: getSortedRowModel(),
        onColumnFiltersChange: setColumnFilters,
        manualFiltering: true
    });

    const rows = useMemo(() => table.getRowModel().rows, [table.getRowModel().rows]);
    const columnHeaderCells = useMemo(() => table.getHeaderGroups(), [table.getHeaderGroups()]);

    const { ref, inView } = useInView();

    const canFetchMore = useMemo(() => rows.length < totalMatches, [totalMatches, rows.length]);

    useEffect(() => {
        if (inView && !isFetching && canFetchMore) {
            fetchNextPage();
        }
    }, [inView, canFetchMore]);

    return (
        <>
            <Switcher
                values={[
                    { label: 'Open', value: true },
                    { label: 'Closed', value: false }
                ]}
                onChange={setIsOpen}
                selected={isOpen}
                className="mr-auto bg-gray-800"
            />
            {trades.length == 0 ? (
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        height: '100%'
                    }}
                >
                    <span className="font-medium ml-1 my-2 text-center text-gray-500">No Trades</span>
                </div>
            ) : isRefetching ? (
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        alignItems: 'center',
                        height: '100%'
                    }}
                >
                    <Spinner />
                </div>
            ) : (
                <div className="flex flex-col h-full overflow-y-scroll">
                    <table className="border-spacing-0 border-separate w-full bg-gray-900">
                        <thead className="sticky top-0 z-10 bg-gray-900">
                            {columnHeaderCells.map((headerGroup) => (
                                <tr key={headerGroup.id}>
                                    {headerGroup.headers.map((header) => {
                                        return (
                                            <th
                                                key={header.id}
                                                data-columnid={header.id}
                                                colSpan={header.colSpan}
                                                className={`${header.id} border-t border-b border-gray-700 py-3 relative cursor-pointer select-none min-w-[100px] first-of-type:w-[110px] before:absolute before:top-3 before:right-0 before:h-5 not-last-of-type:before:w-px before:bg-gray-700`}
                                            >
                                                {header.isPlaceholder ? null : (
                                                    <div className="flex items-center px-3 h-[20px]">
                                                        <span className="text-sm font-medium text-gray-500 whitespace-nowrap">
                                                            {flexRender(
                                                                header.column.columnDef.header,
                                                                header.getContext()
                                                            )}
                                                        </span>
                                                    </div>
                                                )}
                                            </th>
                                        );
                                    })}
                                </tr>
                            ))}
                        </thead>
                        {/* {isRefetching && (
                        <UpdateTableSpinnerWrapper>
                            <CircularProgress sx={{ margin: 'auto' }} />
                        </UpdateTableSpinnerWrapper>
                )} */}
                        <tbody>
                            {rows.map((row, index, arr) => (
                                <tr
                                    key={row.id}
                                    // prefetch data 10 rows before the end
                                    ref={arr.length - 10 === index ? ref : undefined}
                                    className="cursor-pointer hover:bg-gray-800 transition-colors duration-200"
                                    onClick={() => router.push(`/trades?id=${row.original.id}`)}
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <td
                                            className={`${cell.column.id} py-2.5 px-3 relative first-of-type:pl-4`}
                                            key={cell.id}
                                        >
                                            {flexRender(cell.column.columnDef.cell, {
                                                ...cell.getContext()
                                            })}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                            {!!rows.length && canFetchMore && (
                                <tr>
                                    <td colSpan={table.options.columns.length}>
                                        <span className="flex items-center justify-center w-full sticky left-0">
                                            <Spinner />
                                        </span>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </>
    );
}
