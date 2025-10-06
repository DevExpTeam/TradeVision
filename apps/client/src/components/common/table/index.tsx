import React, {
    Dispatch,
    forwardRef,
    MouseEvent,
    ReactNode,
    SetStateAction,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState
} from 'react';
import { Cell, Header, Row, Table as TableType, flexRender } from '@tanstack/react-table';
import { useInView } from 'react-intersection-observer';
import { FetchNextPageOptions, InfiniteData, InfiniteQueryObserverResult } from '@tanstack/query-core';
import { useAtomValue } from 'jotai';
import { useRouter } from 'next/router';

import { FilterRow } from './FilterRow';
import { TableHeadPopup } from './TableHeadPopup';
import {
    Spinner,
    TWPopover,
    TWPopoverContent,
    TWPopoverTrigger,
    TWTooltip,
    TWTooltipContent,
    TWTooltipTrigger
} from '@optionswatch/client/ui';

import { authSubscribedAtom } from '@optionswatch/client/atom/global';
import { ClientRoutes, GroupRow } from '@optionswatch/common';
import { FormatterValue, IFilterOption } from './config';
import { cn } from '@optionswatch/client/utils/cn';

import { ReactComponent as EmptyIcon } from '../../../../public/images/empty.svg';
import { ListFilter, Lock } from 'lucide-react';
import { TH } from './TH';

interface IProps<Record, Col> {
    setOpenedRow: (val: Row<Partial<Record>>, e: MouseEvent) => void;
    onTickerSearchChange: (id: any) => void;
    fetchNextPage?: (
        options?: FetchNextPageOptions | undefined
    ) => Promise<InfiniteQueryObserverResult<InfiniteData<any, unknown>, Error>>;
    isFetching: boolean;
    isRefetching: boolean;
    totalMatches: number;
    resetTab?: () => void;
    table: TableType<Partial<Record>>;
    columnsTooltips: { [key in keyof Partial<Record>]: { Title: ReactNode; Description: ReactNode } };
    filterOptions: { [key in keyof Partial<Record>]: IFilterOption<FormatterValue, Col> };
    isSearchInputActive: boolean;
    setIsSearchInputActive: Dispatch<SetStateAction<boolean>>;
    renderAdornment?: (row: Row<Partial<Record>>, cell: Cell<Partial<Record>, unknown>) => ReactNode;
    noTickerText?: string;
    cellProps?: any;
    useLoader?: boolean;
}

export function GenericTable<Record, Col>({
    setOpenedRow,
    onTickerSearchChange,
    fetchNextPage,
    isFetching,
    isRefetching,
    totalMatches,
    resetTab,
    table,
    columnsTooltips,
    filterOptions,
    renderAdornment,
    noTickerText,
    cellProps,
    useLoader = true
}: IProps<Record, Col>) {
    // state
    const isSubActive = useAtomValue(authSubscribedAtom);
    const router = useRouter();

    const [tableHeadPopupData, setTableHeadPopupData] = useState<Header<Partial<Record>, unknown> | null>(null);
    const [isTableHeadPopupOpen, setIsTableHeadPopupOpen] = useState(false);

    const tableHeadRef = useRef<HTMLTableRowElement | null>(null);

    const rows = useMemo(() => table.getRowModel().rows, [table.getRowModel().rows]);
    const columnHeaderCells = useMemo(() => table.getHeaderGroups(), [table.getHeaderGroups()]);

    // handlers
    const handleClick = (headerData: Header<Partial<Record>, unknown>) => {
        setTableHeadPopupData(headerData);
        setIsTableHeadPopupOpen(true);
    };

    const handleClose = () => {
        setIsTableHeadPopupOpen(false);
        setTableHeadPopupData(null);
    };

    const resetFilter = useCallback(
        (id: keyof typeof filterOptions) => {
            table.setColumnFilters((prev) => {
                const newFilters = [...prev];
                const currentFilterIndex = newFilters.findIndex((filter) => filter.id === id);
                if (currentFilterIndex !== -1) {
                    newFilters.splice(currentFilterIndex, 1);
                    return newFilters;
                }
                return prev;
            });
        },
        [table]
    );

    const onFilterChipClick = useCallback(
        (id: keyof Partial<Record>) => {
            const header = columnHeaderCells[0].headers.find((col) => col.id === id);

            if (header) {
                setTableHeadPopupData(header);
            }
        },
        [setTableHeadPopupData]
    );

    // infinite scroll
    const { ref, inView } = useInView();

    const canFetchMore = useMemo(() => rows.length < totalMatches, [totalMatches, rows.length]);

    useEffect(() => {
        if (inView && !isFetching && canFetchMore) {
            fetchNextPage?.();
        }
    }, [inView, canFetchMore]);

    return (
        <>
            <div className="w-full overflow-auto overscroll-none">
                <table className="border-spacing-0 border-separate w-full">
                    <thead className="sticky top-0 z-10 bg-gray-800">
                        {columnHeaderCells.map((headerGroup) => (
                            <tr key={headerGroup.id} ref={tableHeadRef}>
                                {headerGroup.headers.map((header) => {
                                    const canFilterColumn = header.column.getCanFilter();
                                    const { Title, Description } = columnsTooltips[header.id] || {};
                                    const config = filterOptions[header.id];
                                    const showOnlyForSubUsers = config?.isPremiumFeature && !isSubActive;
                                    const isSearchCell = !!header.column.columnDef.meta?.cellSearch;

                                    return canFilterColumn ? (
                                        <TWPopover
                                            key={header.id}
                                            open={isTableHeadPopupOpen}
                                            onOpenChange={setIsTableHeadPopupOpen}
                                        >
                                            <TWTooltip>
                                                <TWPopoverTrigger
                                                    asChild
                                                    onClick={(e) => {
                                                        if (showOnlyForSubUsers) {
                                                            e.stopPropagation();
                                                            router.push(ClientRoutes.UPGRADE);
                                                            return;
                                                        }

                                                        handleClick(header);
                                                    }}
                                                >
                                                    <TWTooltipTrigger asChild>
                                                        <TH
                                                            header={header}
                                                            isSearchCell={isSearchCell}
                                                            onTickerSearchChange={onTickerSearchChange}
                                                            handleClick={handleClick}
                                                            canFilterColumn={canFilterColumn}
                                                        />
                                                    </TWTooltipTrigger>
                                                </TWPopoverTrigger>

                                                <TWTooltipContent side="bottom" className="max-w-[300px]">
                                                    {header.id && !!Title ? (
                                                        showOnlyForSubUsers ? (
                                                            <>
                                                                <p className="title text-xs font-semibold mb-2">
                                                                    Premium Feature
                                                                </p>
                                                                <p className="text-xs whitespace-break-spaces">
                                                                    {`These features are available\nfor the premium plan`}
                                                                </p>
                                                            </>
                                                        ) : (
                                                            <>
                                                                {Title}
                                                                {Description}
                                                            </>
                                                        )
                                                    ) : null}
                                                </TWTooltipContent>
                                                {tableHeadPopupData && tableHeadPopupData.id === header.id && (
                                                    <TWPopoverContent
                                                        className="overflow-hidden w-auto p-0"
                                                        align="start"
                                                        useMobileFullscreen
                                                    >
                                                        <TableHeadPopup<Record, Col>
                                                            isOpen
                                                            headerData={tableHeadPopupData}
                                                            onClose={handleClose}
                                                            resetFilter={resetFilter}
                                                            resetTab={resetTab}
                                                            filterOptions={filterOptions}
                                                            columnsTooltips={columnsTooltips}
                                                        />
                                                    </TWPopoverContent>
                                                )}
                                            </TWTooltip>
                                        </TWPopover>
                                    ) : (
                                        <TWTooltip key={header.id}>
                                            <TWTooltipTrigger asChild>
                                                <TH
                                                    header={header}
                                                    isSearchCell={isSearchCell}
                                                    onTickerSearchChange={onTickerSearchChange}
                                                    canFilterColumn={canFilterColumn}
                                                />
                                            </TWTooltipTrigger>

                                            <TWTooltipContent side="bottom" className="max-w-[300px]">
                                                {header.id && !!Title ? (
                                                    showOnlyForSubUsers ? (
                                                        <>
                                                            <p className="title text-xs font-semibold mb-2">
                                                                Premium Feature
                                                            </p>
                                                            <p className="text-xs whitespace-break-spaces">
                                                                {`These features are available\nfor the premium plan`}
                                                            </p>
                                                        </>
                                                    ) : (
                                                        <>
                                                            {Title}
                                                            {Description}
                                                        </>
                                                    )
                                                ) : null}
                                            </TWTooltipContent>
                                        </TWTooltip>
                                    );
                                })}
                            </tr>
                        ))}
                        <FilterRow<Record, Col>
                            resetFilter={resetFilter}
                            table={table}
                            onTickerSearchChange={onTickerSearchChange}
                            onFilterChipClick={onFilterChipClick}
                            resetTab={resetTab}
                            filterOptions={filterOptions}
                            columnsTooltips={columnsTooltips}
                            handleClose={handleClose}
                            tableHeadPopupData={tableHeadPopupData}
                        />
                    </thead>
                    {isRefetching && useLoader && (
                        <div className="fixed top-0 left-0 bg-gray-800/70 backdrop-blur-sm w-screen h-screen flex items-center justify-center z-[10000]">
                            <div className="flex items-center justify-center w-[108px] h-[108px] rounded-[20px] bg-gray-800">
                                <Spinner size={40} className="m-auto" />
                            </div>
                        </div>
                    )}
                    <tbody>
                        {rows.map((row, index, arr) => {
                            const isGroupRow = (row.original as Partial<Record> & GroupRow).groupRow;

                            return (
                                <tr
                                    key={row.id}
                                    // prefetch data 10 rows before the end
                                    ref={arr.length - 10 === index ? ref : undefined}
                                    className={cn(
                                        'group/row',
                                        'cursor-pointer hover-transition hover:bg-[#292b32]',
                                        isGroupRow ? 'bg-[#2A2D36]' : 'bg-gray-800'
                                    )}
                                    onClick={(e) => setOpenedRow(row, e)}
                                >
                                    {row.getVisibleCells().map((cell, index) => {
                                        const config = filterOptions[cell.column.id];
                                        const showOnlyForSubUsers = config?.isPremiumFeature && !isSubActive;
                                        return (
                                            <td
                                                key={cell.id}
                                                className={cn(
                                                    cell.column.id,
                                                    'py-2.5 px-3 bg-inherit relative',
                                                    'first-of-type:pl-4 last-of-type:pr-4',

                                                    // specific columns classes (move to table wraper of specific page)
                                                    '[&.ticker,&.expiration,&.id]:sticky [&.ticker,&.expiration,&.id]:z-5 [&.ticker,&.expiration,&.id]:before:content-[""] [&.ticker,&.expiration,&.id]:before:absolute [&.ticker,&.expiration,&.id]:before:top-0 [&.ticker,&.expiration,&.id]:before:right-0 [&.ticker,&.expiration,&.id]:before:h-full [&.ticker,&.expiration,&.id]:before:w-[1px] [&.ticker,&.expiration,&.id]:before:bg-[#292B32] [&.ticker,&.expiration,&.id]:before:hover-transition',
                                                    '[&.ticker,&.id]:left-0',
                                                    '[&.expiration]:left-[228px]',
                                                    'max-mobile:[&.expiration]:relative max-mobile:[&.expiration]:before:content-none'
                                                )}
                                            >
                                                {isGroupRow ? (
                                                    <div className="capitalize whitespace-nowrap">
                                                        {index === 0 ? (
                                                            <b>
                                                                {
                                                                    (row.original as Partial<Record> & GroupRow)
                                                                        ._valueToRender
                                                                }
                                                            </b>
                                                        ) : null}
                                                    </div>
                                                ) : (
                                                    <>
                                                        {renderAdornment?.(row, cell)}
                                                        <div
                                                            className={cn(
                                                                'capitalize whitespace-nowrap',
                                                                '[&_.secondary]:text-gray-500 [&_.green]:text-positive [&_.red]:text-negative [&_.end]:text-end [&_.lowercase]:lowercase'
                                                            )}
                                                        >
                                                            {showOnlyForSubUsers ? (
                                                                <div className="flex items-center justify-center gap-1">
                                                                    <Lock size={16} className="stroke-gray-500" />
                                                                    <p className="text-sm text-gray-500">Premium</p>
                                                                </div>
                                                            ) : (
                                                                flexRender(cell.column.columnDef.cell, {
                                                                    ...cell.getContext(),
                                                                    ...cellProps
                                                                })
                                                            )}
                                                        </div>
                                                    </>
                                                )}
                                            </td>
                                        );
                                    })}
                                </tr>
                            );
                        })}
                        {!!rows.length && canFetchMore && (
                            <tr>
                                <td colSpan={table.options.columns.length}>
                                    <div
                                        className={cn(
                                            'flex items-center justify-center w-full sticky left-0',
                                            isFetching ? 'opacity-100' : 'opacity-0',
                                            'max-w-[calc(100vw_-_var(--desktopTabbarWidth))]'
                                        )}
                                    >
                                        <Spinner className="mx-auto" size={20} />
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {!rows.length && (
                <div className="v-flex w-full items-center justify-center gap-1 mt-[100px]">
                    <div className="flex items-center justify-center w-12 h-12 rounded-full bg-gray-900 mb-3">
                        <EmptyIcon className="text-gray-500" />
                    </div>
                    <p className="text-sm/5 font-semibold">{noTickerText || 'No tickers found'}</p>
                    <p className="text-xs text-gray-500">Adjust your search or try different filters</p>
                </div>
            )}
        </>
    );
}
