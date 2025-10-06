import React, { ReactNode, useCallback, useMemo, useState } from 'react';
import { Header, Table } from '@tanstack/react-table';
import { MoveUp, X } from 'lucide-react';

import { FormatterValue, IFilterOption } from '../config';
import { cn } from '@optionswatch/client/utils/cn';

import { TWButton, TWPopover, TWPopoverContent, TWPopoverTrigger } from '@optionswatch/client/ui';
import { TableHeadPopup } from '../TableHeadPopup';

interface IProps<Record, Col> {
    resetFilter: (id: keyof Partial<Record>) => void;
    table: Table<Partial<Record>>;
    onTickerSearchChange: (id: keyof Partial<Record>) => void;
    onFilterChipClick?: (id: keyof Partial<Record>, target: EventTarget) => void;
    resetTab?: () => void;
    filterOptions: { [key in keyof Partial<Record>]: IFilterOption<FormatterValue, Col> };
    columnsTooltips: { [key in keyof Partial<Record>]: { Title: ReactNode; Description: ReactNode } };
    handleClose: () => void;
    tableHeadPopupData: Header<Partial<Record>, unknown> | null;
}

export function FilterRow<Record, Col>({
    resetFilter,
    table,
    onTickerSearchChange,
    onFilterChipClick,
    resetTab,
    filterOptions,
    columnsTooltips,
    handleClose,
    tableHeadPopupData
}: IProps<Record, Col>) {
    const { sorting, columnFilters, globalFilter } = table.getState();

    const [isFilterPopupOpen, setIsFilterPopupOpen] = useState(false);
    const [isSortPopupOpen, setIsSortPopupOpen] = useState(false);

    const resetAll = useCallback(() => {
        table.resetSorting();
        table.resetColumnFilters();
        table.resetGlobalFilter();
        resetTab?.();
    }, [table, resetTab]);

    const resetSorting = useCallback(
        (e) => {
            e.stopPropagation();
            table.resetSorting();
            resetTab?.();
        },
        [table, resetTab]
    );

    const isVisible = useMemo(
        () => !!sorting.length || !!globalFilter?.length || !!columnFilters.length,
        [sorting, globalFilter, columnFilters]
    );
    const close = () => {
        handleClose();
        setIsSortPopupOpen(false);
        setIsFilterPopupOpen(false);
    };

    return isVisible ? (
        <tr className="filter-row">
            <th colSpan={table.options.columns.length}>
                <div className="flex gap-2 items-center py-2 px-4 border-b border-b-[#292B32] sticky left-0 w-full max-w-[calc(100vw_-_var(--desktopTabbarWidth))] overflow-x-auto max-mobile:max-w-[calc(100vw_-_16px)]">
                    {sorting.map(({ id, desc }) => (
                        <TWPopover key={`sort_${id}`} open={isSortPopupOpen} onOpenChange={setIsSortPopupOpen}>
                            <TWPopoverTrigger
                                asChild
                                onClick={(e) => {
                                    onFilterChipClick?.(id as keyof Partial<Record>, e.currentTarget);
                                }}
                            >
                                <div className="flex items-center gap-1 py-1.5 px-3 rounded-[28px] bg-branding-blue/10 hover-transition cursor-pointer hover:opacity-80">
                                    <MoveUp
                                        size={14}
                                        className={cn(
                                            'hover-transition stroke-branding-blue-light',
                                            desc && 'rotate-180'
                                        )}
                                    />
                                    <p className="text-xs font-medium text-branding-blue-light whitespace-nowrap">
                                        {filterOptions[id as keyof Partial<Record>]?.sortTitle}
                                    </p>
                                    <X
                                        size={14}
                                        onClick={resetSorting}
                                        className="hover-transition stroke-branding-blue-light/80"
                                    />
                                </div>
                            </TWPopoverTrigger>
                            {tableHeadPopupData && tableHeadPopupData.id === id && (
                                <TWPopoverContent
                                    className="overflow-hidden w-auto p-0"
                                    align="start"
                                    useMobileFullscreen
                                >
                                    <TableHeadPopup<Record, Col>
                                        isOpen
                                        headerData={tableHeadPopupData}
                                        onClose={close}
                                        resetFilter={resetFilter}
                                        resetTab={resetTab}
                                        filterOptions={filterOptions}
                                        columnsTooltips={columnsTooltips}
                                    />
                                </TWPopoverContent>
                            )}
                        </TWPopover>
                    ))}
                    {!!sorting.length && <div className="w-[1px] min-w-[1px] h-5 mx-1 bg-[#292B32]" />}
                    {globalFilter?.map((ticker: keyof Partial<Record>) => (
                        <div
                            className="flex items-center gap-1 py-1.5 px-3 rounded-[28px] bg-branding-blue/10 hover-transition cursor-pointer hover:opacity-80"
                            key={`filter_ticker-${String(ticker)}`}
                        >
                            <p className="text-xs font-medium text-branding-blue-light whitespace-nowrap">
                                {`Ticker: ${String(ticker)}`}
                            </p>
                            <X
                                size={14}
                                onClick={() => {
                                    onTickerSearchChange(ticker);
                                    resetTab?.();
                                }}
                                className="hover-transition stroke-branding-blue-light/80"
                            />
                        </div>
                    ))}
                    {columnFilters.map(({ id, value }) => {
                        const filterConfig = filterOptions[id as keyof Partial<Record>]?.items?.find(
                            (item) => item.value === value
                        );
                        return (
                            <TWPopover
                                key={`filter_${id}`}
                                open={isFilterPopupOpen}
                                onOpenChange={setIsFilterPopupOpen}
                            >
                                <TWPopoverTrigger
                                    onClick={(e) => {
                                        onFilterChipClick?.(id as keyof Partial<Record>, e.currentTarget);
                                    }}
                                >
                                    <div className="flex items-center gap-1 py-1.5 px-3 rounded-[28px] bg-branding-blue/10 hover-transition cursor-pointer hover:opacity-80">
                                        <p className="text-xs font-medium text-branding-blue-light whitespace-nowrap">
                                            {filterOptions[id as keyof Partial<Record>]?.filterFormatter(
                                                value as any,
                                                filterConfig?.label ?? ''
                                            )}
                                        </p>
                                        <X
                                            size={14}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                resetFilter(id as keyof Partial<Record>);
                                                resetTab?.();
                                                close();
                                            }}
                                            className="hover-transition stroke-branding-blue-light/80"
                                        />
                                    </div>
                                </TWPopoverTrigger>
                                {tableHeadPopupData && tableHeadPopupData.id === id && (
                                    <TWPopoverContent className="overflow-hidden w-auto p-0" align="start">
                                        <TableHeadPopup<Record, Col>
                                            isOpen
                                            headerData={tableHeadPopupData}
                                            onClose={close}
                                            resetFilter={resetFilter}
                                            resetTab={resetTab}
                                            filterOptions={filterOptions}
                                            columnsTooltips={columnsTooltips}
                                        />
                                    </TWPopoverContent>
                                )}
                            </TWPopover>
                        );
                    })}
                    <TWButton variant="reset" onClick={resetAll}>
                        <p className="text-xs whitespace-nowrap font-medium text-branding-blue-light hover-transition cursor-pointer hover:opacity-80">
                            Reset all
                        </p>
                    </TWButton>
                </div>
            </th>
        </tr>
    ) : null;
}
