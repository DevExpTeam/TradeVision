import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import moment from 'moment';
import {
    ColumnFiltersState,
    getCoreRowModel,
    getFacetedMinMaxValues,
    getFacetedRowModel,
    getFacetedUniqueValues,
    getSortedRowModel,
    SortingState,
    useReactTable
} from '@tanstack/react-table';
import { useAtom, useAtomValue } from 'jotai';

import {
    ClientRoutes,
    EventCol,
    FilterControl,
    EconomicsRecord,
    GroupRow,
    SortDir,
    UIFilter
} from '@optionswatch/common';
import { columns } from './columns';
import { allUpcomingEventsDataQAtom } from '@optionswatch/client/atom/events';
import { authSubscribedAtom } from '@optionswatch/client/atom/global';
import { columnsTooltips, filterOptions } from './config';
import {
    defaultFilterState,
    eventsSettingsAtom,
    eventsSettingsVersion
} from '@optionswatch/client/atom/events/settings';

import { GenericTable } from '../../common/table';
import { RefreshButton } from '@optionswatch/client/components/common/refresh-button';
import { TableSelector } from '../../common/table-selector';
import { cn } from '@optionswatch/client/utils/cn';
import { Spinner, TWButton } from '@optionswatch/client/ui';

export const Events = () => {
    const [{ data, fetchNextPage, isLoading, isFetching, isRefetching, refetch }] = useAtom(allUpcomingEventsDataQAtom);
    const isSubActive = useAtomValue(authSubscribedAtom);
    const [eventsSettings, setEventsSettings] = useAtom(eventsSettingsAtom);
    const [sorting, setSorting] = useState<SortingState>(
        eventsSettings.sort?.length
            ? [{ id: eventsSettings.sort[0].field, desc: eventsSettings.sort[0].direction === SortDir.DESC }]
            : []
    );
    const totalMatches = useMemo(() => data?.pages?.[0]?.totalCount ?? 0, [data]);

    const eventsRows = useMemo(() => data?.pages?.flatMap((page) => page?.data) ?? [], [data]);

    const eventsRowsWithGroupRows = useMemo(() => {
        const transformValue = (val: string) => moment(val).format('ddd MMM DD, YYYY');

        const res: (Partial<EconomicsRecord> & GroupRow)[] = [];

        eventsRows.forEach((row) => {
            const newRow = {
                ...row,
                datetime: (eventsSettings.useLocalTimezone
                    ? moment.tz(row.datetime, 'America/New_York').local()
                    : moment(row.datetime)
                ).format(row.datetime === row.date ? 'YYYY-MM-DD' : 'YYYY-MM-DD HH:mm:ss')
            };

            const currDate = newRow.datetime;

            if (res.find((resultsRow) => resultsRow._valueToRender === transformValue(currDate))) {
                res.push(newRow);
            } else {
                res.push({ _valueToRender: transformValue(currDate), groupRow: true });
                res.push(newRow);
            }
        });
        return res;
    }, [eventsRows, eventsSettings.useLocalTimezone]);

    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>(eventsSettings.uiFilters || []);

    const table = useReactTable({
        data: eventsRowsWithGroupRows,
        columns,
        state: {
            sorting,
            columnFilters
        },
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        onColumnFiltersChange: setColumnFilters,
        getFacetedRowModel: getFacetedRowModel(),
        getFacetedUniqueValues: getFacetedUniqueValues(),
        getFacetedMinMaxValues: getFacetedMinMaxValues(),
        enableSortingRemoval: false,
        manualFiltering: true,
        manualSorting: true,
        onSortingChange: setSorting
    });

    // sync frontend and backend filters
    useEffect(() => {
        const filterControls: FilterControl<EventCol>[] = [];

        columnFilters.forEach((filter) => {
            const { id, value } = filter as UIFilter<EventCol>;

            const filterControl = filterOptions[id]?.getFilterControlsFromUIFilters?.(value);

            if (filterControl) {
                filterControls.push(filterControl);
            }
        });

        setEventsSettings({
            filterControls,
            uiFilters: columnFilters as Array<UIFilter<EventCol>>,
            version: eventsSettingsVersion,
            sort: sorting.length
                ? [{ field: sorting[0].id as EventCol, direction: sorting[0].desc ? SortDir.DESC : SortDir.ASC }]
                : []
        });
    }, [columnFilters, eventsSettingsVersion, sorting]);

    // IMPORTANT NOTE:
    // We use that effect to keep user settings in local storage updated
    // (in case if we change settings format or add/remove some fields we need to reset settings to avoid bugs)
    useEffect(() => {
        if (eventsSettings.version !== eventsSettingsVersion) {
            setEventsSettings(defaultFilterState);
            setColumnFilters([]);
        }
    }, [eventsSettings, eventsSettingsVersion]);

    return (
        <div
            className={cn(
                'v-flex items-start justify-start width-[calc(100%_+_32px_+_24px)] ml-[-32px] relative max-mobile:w-[calc(100%_+_32px)] max-mobile:ml-[-16px] max-mobile:mt-0',
                isSubActive ? 'h-full' : 'h-[calc(100%_-_64px)]'
            )}
        >
            {isLoading ? (
                <Spinner className="m-auto" />
            ) : (
                <>
                    <div className="flex items-center w-full p-4 gap-2">
                        <TableSelector table="Events" />
                        <RefreshButton isActive={isRefetching} onClick={refetch} />
                        <Link href={ClientRoutes.TRENDS_AI} style={{ marginLeft: 'auto' }}>
                            <TWButton variant="secondary">
                                <p className="text-xs">Back to Home</p>
                            </TWButton>
                        </Link>
                    </div>
                    <GenericTable<EconomicsRecord & GroupRow, EventCol>
                        isFetching={isFetching}
                        isRefetching={isRefetching}
                        isSearchInputActive={false}
                        fetchNextPage={fetchNextPage}
                        setIsSearchInputActive={() => {}}
                        onTickerSearchChange={() => {}}
                        table={table}
                        filterOptions={filterOptions}
                        setOpenedRow={() => {}}
                        totalMatches={totalMatches}
                        noTickerText="No events"
                        columnsTooltips={columnsTooltips}
                        useLoader={false}
                    />
                </>
            )}
        </div>
    );
};
