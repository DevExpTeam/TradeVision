import React, { Dispatch, FC, SetStateAction, useEffect, useState } from 'react';
import {
    ColumnFiltersState,
    Row,
    SortingState,
    getCoreRowModel,
    getFacetedMinMaxValues,
    getFacetedRowModel,
    getFacetedUniqueValues,
    getFilteredRowModel,
    getSortedRowModel,
    useReactTable
} from '@tanstack/react-table';
import { useAtom } from 'jotai';
import { FetchNextPageOptions, InfiniteData, InfiniteQueryObserverResult } from '@tanstack/query-core';

import { columnsTooltips, filterOptions, tabsConfig } from '../config';
import { columns } from '../columns';
import {
    EarningsAlertType,
    Tabs,
    UnusualTradeCol,
    UnusualTradeFilterCol,
    UnusualTradeRecord
} from '@optionswatch/common';
import { defaultFilterState, smartSettingVersion, unusualSettingsAtom } from '@optionswatch/client/atom/unusual-trades';
import { FilterControl, QueryOp, SortDir, UIFilter } from '@optionswatch/common';

import { GenericTable } from '@optionswatch/client/components/common/table';

interface IProps {
    data: UnusualTradeRecord[];
    globalFilter: string[] | undefined;
    setGlobalFilter: Dispatch<SetStateAction<string[] | undefined>>;
    setOpenedRow: Dispatch<SetStateAction<Row<Partial<UnusualTradeRecord>> | null>>;
    onTickerSearchChange: (id: UnusualTradeFilterCol.TICKER) => void;
    fetchNextPage: (
        options?: FetchNextPageOptions | undefined
    ) => Promise<InfiniteQueryObserverResult<InfiniteData<UnusualTradeRecord[] | undefined, unknown>, Error>>;
    excludeEarnings: EarningsAlertType;
    excludeEtf: boolean;
    isFetching: boolean;
    isRefetching: boolean;
    totalMatches: number;
    selectedTab: Tabs | null;
    resetTab: () => void;
    resetPredefinedFilters: boolean;
    setResetPredefinedFilters: Dispatch<SetStateAction<boolean>>;
}

export const Table: FC<IProps> = ({
    data,
    globalFilter,
    setGlobalFilter,
    setOpenedRow,
    onTickerSearchChange,
    fetchNextPage,
    excludeEarnings,
    excludeEtf,
    isFetching,
    isRefetching,
    totalMatches,
    selectedTab,
    resetTab,
    resetPredefinedFilters,
    setResetPredefinedFilters
}) => {
    // state
    const [unusualSettings, setUnusualSettings] = useAtom(unusualSettingsAtom);
    const [sorting, setSorting] = useState<SortingState>(
        unusualSettings.sort?.length
            ? [{ id: unusualSettings.sort[0].field, desc: unusualSettings.sort[0].direction === SortDir.DESC }]
            : []
    );
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>(unusualSettings.uiFilters || []);
    const [isSearchInputActive, setIsSearchInputActive] = useState(false);

    useEffect(() => {
        if (resetPredefinedFilters) {
            setColumnFilters([]);
            setSorting([]);
            setResetPredefinedFilters(false);
        }
    }, [resetPredefinedFilters]);

    const table = useReactTable({
        data,
        columns,
        state: {
            sorting,
            columnFilters,
            globalFilter
        },
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        onColumnFiltersChange: setColumnFilters,
        onGlobalFilterChange: setGlobalFilter,
        getFilteredRowModel: getFilteredRowModel(),
        getFacetedRowModel: getFacetedRowModel(),
        getFacetedUniqueValues: getFacetedUniqueValues(),
        getFacetedMinMaxValues: getFacetedMinMaxValues(),
        enableSortingRemoval: false,
        onSortingChange: setSorting,
        globalFilterFn: (row, _columnId, value) =>
            value.length ? value.includes(row.getValue(UnusualTradeCol.TICKER)) : true
    });

    // handle predefined filter
    useEffect(() => {
        if (selectedTab) {
            const tab = tabsConfig.find(({ id }) => id === selectedTab);
            setColumnFilters(tab?.defaultFilters || []);
            setSorting(tab?.defaultSorting || []);
        }
    }, [selectedTab, tabsConfig]);

    // sync frontend and backend filters
    useEffect(() => {
        const filterControls: FilterControl<UnusualTradeCol>[] = [];

        if (globalFilter?.length) {
            filterControls.push({
                columnName: UnusualTradeCol.TICKER,
                operator: QueryOp.IN,
                query: { lower: globalFilter?.join(',') ?? null, upper: null }
            });
        }
        columnFilters.forEach((filter) => {
            const { id, value } = filter as UIFilter<UnusualTradeCol>;

            const filterControl = filterOptions[id]?.getFilterControlsFromUIFilters?.(value);

            if (filterControl) {
                filterControls.push(filterControl);
            }
        });

        setUnusualSettings({
            filterControls,
            uiFilters: columnFilters as Array<UIFilter<UnusualTradeCol>>,
            globalFilter,
            sort: sorting.length
                ? [{ field: sorting[0].id as UnusualTradeCol, direction: sorting[0].desc ? SortDir.DESC : SortDir.ASC }]
                : [],
            excludeEarnings,
            excludeEtf,
            selectedTab,
            version: smartSettingVersion
        });
    }, [columnFilters, globalFilter, sorting, excludeEarnings, excludeEtf, selectedTab, smartSettingVersion]);

    // IMPORTANT NOTE:
    // We use that effect to keep user settings in local storage updated
    // (in case if we change settings format or add/remove some fields we need to reset settings to avoid bugs)
    useEffect(() => {
        if (unusualSettings.version !== smartSettingVersion) {
            setUnusualSettings(defaultFilterState);
            setGlobalFilter(undefined);
            setSorting([]);
            setColumnFilters([]);
        }
    }, [unusualSettings, smartSettingVersion]);

    return (
        <GenericTable<UnusualTradeRecord, UnusualTradeCol>
            setOpenedRow={setOpenedRow}
            setIsSearchInputActive={setIsSearchInputActive}
            isSearchInputActive={isSearchInputActive}
            onTickerSearchChange={onTickerSearchChange}
            isFetching={isFetching}
            isRefetching={isRefetching}
            totalMatches={totalMatches}
            resetTab={resetTab}
            table={table}
            columnsTooltips={columnsTooltips}
            filterOptions={filterOptions}
            fetchNextPage={fetchNextPage}
        />
    );
};
