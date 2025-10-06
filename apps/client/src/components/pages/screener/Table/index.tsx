import { FetchNextPageOptions, InfiniteData, InfiniteQueryObserverResult } from '@tanstack/query-core';
import {
    Cell,
    ColumnFiltersState,
    Row,
    SortingState,
    getCoreRowModel,
    getFacetedMinMaxValues,
    getFacetedRowModel,
    getFacetedUniqueValues,
    getSortedRowModel,
    useReactTable
} from '@tanstack/react-table';
import { useAtom, useAtomValue } from 'jotai';
import { Dispatch, MouseEvent, SetStateAction, useCallback, useEffect, useMemo, useState } from 'react';
import moment from 'moment';

import { authSubscribedAtom } from '@optionswatch/client/atom/global';
import {
    defaultFilterState,
    screenerColumnsAtom,
    screenerSettingsAtom,
    screenerSettingsVersion,
    trendsAiVersionAtom
} from '@optionswatch/client/atom/screener/settings';
import { allWatchlistsQAtom } from '@optionswatch/client/atom/watchlist';
import { useIsMobilePhone } from '@optionswatch/client/hooks';
import {
    EditWatchlistId,
    FilterControl,
    QueryOp,
    ScreenerCol,
    ScreenerRecord,
    SortDir,
    UIFilter
} from '@optionswatch/common';

import { getColumns } from '../columns';
import { getColumnTooltips, getFilterOptions } from '../config';
import { watchlistMarkColors } from '@optionswatch/client/constants/watchlist';

import { AddToWatchlistPopup } from '@optionswatch/client/components/common/add-to-watchlist-popup';
import { GenericTable } from '@optionswatch/client/components/common/table';

import { cn } from '@optionswatch/client/utils/cn';
import { Bookmark } from 'lucide-react';
import { TWPopover, TWPopoverContent, TWPopoverTrigger } from '@optionswatch/client/ui';
import { useMediaQuery } from '@optionswatch/client/hooks/use-media-query';

interface IProps {
    openWatchlistModal: (defaultEditId?: EditWatchlistId) => void;
    setIsSubscribeModalOpened: Dispatch<SetStateAction<boolean>>;
    data: ScreenerRecord[];
    fetchNextPage: (options?: FetchNextPageOptions | undefined) => Promise<
        InfiniteQueryObserverResult<
            InfiniteData<
                {
                    data: Array<ScreenerRecord>;
                    totalCount: number;
                },
                unknown
            >,
            Error
        >
    >;
    isFetching: boolean;
    isRefetching: boolean;
    totalMatches: number;
}

function ScreenerTable({ openWatchlistModal, data, fetchNextPage, isFetching, isRefetching, totalMatches }: IProps) {
    const [screenerSettings, setScreenerSettings] = useAtom(screenerSettingsAtom);

    const [globalFilter, setGlobalFilter] = useState(screenerSettings.globalFilter || undefined);
    const [sorting, setSorting] = useState<SortingState>(
        screenerSettings.sort?.length
            ? [{ id: screenerSettings.sort[0].field, desc: screenerSettings.sort[0].direction === SortDir.DESC }]
            : []
    );
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>(screenerSettings.uiFilters || []);

    const [isSearchInputActive, setIsSearchInputActive] = useState(false);
    const [openedTickerId, setOpenedTickerId] = useState<ScreenerRecord['id'] | null>(null);

    const isMobilePhone = useMediaQuery('(max-width: 768px)');

    const { data: watchLists } = useAtomValue(allWatchlistsQAtom);
    const isSubActive = useAtomValue(authSubscribedAtom);
    const trendsAiVersion = useAtomValue(trendsAiVersionAtom);

    const userWatchlists = useMemo(() => watchLists?.filter(({ isPublic }) => !isPublic), [watchLists]);
    const openedTickerData = useMemo(() => data.find(({ id }) => id === openedTickerId), [data, openedTickerId]);

    const [savedColumns] = useAtom(screenerColumnsAtom);

    const columns = useMemo(() => {
        const baseColumns = getColumns(trendsAiVersion);

        if (!savedColumns.length) {
            return baseColumns;
        }

        const baseColumnsMap = new Map(baseColumns.map((col) => [col.accessorKey as string, col]));

        // Filter and order columns based on saved settings
        return savedColumns
            .filter((col) => col.isVisible && baseColumnsMap.has(col.id))
            .map((col) => baseColumnsMap.get(col.id)!);
    }, [getColumns, trendsAiVersion, savedColumns]);

    const supportLastUpdated = useMemo(() => {
        const lastUpdated = data.find(({ support_last_updated }) => support_last_updated)?.support_last_updated;
        return lastUpdated && moment(lastUpdated * 1000).from(moment.utc());
    }, [data, moment.utc()]);

    const filterOptions = useMemo(() => getFilterOptions(trendsAiVersion), [getFilterOptions, trendsAiVersion]);
    const columnsTooltips = useMemo(
        () => getColumnTooltips(supportLastUpdated || null),
        [getColumnTooltips, supportLastUpdated]
    );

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
        getFacetedRowModel: getFacetedRowModel(),
        getFacetedUniqueValues: getFacetedUniqueValues(),
        getFacetedMinMaxValues: getFacetedMinMaxValues(),
        enableSortingRemoval: false,
        manualFiltering: true,
        manualSorting: true,
        onSortingChange: setSorting,
        globalFilterFn: (row, _columnId, value) => (value.length ? value.includes(row.getValue(ScreenerCol.ID)) : true)
    });

    const onTickerSearchChange = useCallback(
        (tickerId: string) => {
            setGlobalFilter((prev) => {
                if (!prev) {
                    return [tickerId];
                }
                const newTickers = [...prev];
                const currentTickerIndex = newTickers.findIndex((ticker) => ticker === tickerId);
                if (currentTickerIndex !== -1) {
                    newTickers.splice(currentTickerIndex, 1);
                    return newTickers.length ? newTickers : undefined;
                } else {
                    return [...newTickers, tickerId];
                }
            });
        },
        [setGlobalFilter]
    );

    const openVisualizer = (row: ScreenerRecord) => window.open(`/visualizer?ticker=${row.id}`, '_blank');

    const renderAdornment = useCallback(
        (row: Row<Partial<ScreenerRecord>>, cell: Cell<Partial<ScreenerRecord>, unknown>) => {
            const watchlistsIds = row.original.watchlistIdArr || [];
            const linkedWatchlists =
                userWatchlists?.filter(({ id }) => watchlistsIds.find(({ watchlistId }) => watchlistId === id)) || [];
            return (
                cell.column.id === ScreenerCol.ID && (
                    <TWPopover modal>
                        <TWPopoverTrigger asChild>
                            <div
                                className={cn(
                                    'absolute p-[3px] left-[-3px] top-1/2 translate-y-[-50%] hover-transition flex h-11 w-11 items-center opacity-0 hover:opacity-80',
                                    !!linkedWatchlists.length && 'opacity-100',
                                    'group-hover/row:opacity-100'
                                )}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (row.original.id) {
                                        setOpenedTickerId(row.original.id);
                                    }
                                }}
                            >
                                {linkedWatchlists.length > 2 && (
                                    <p className="text-[10px]/2.5 font-semibold absolute top-1/2 translate-y-[-50%] z-[3]">
                                        {linkedWatchlists.length}
                                    </p>
                                )}
                                {linkedWatchlists.length ? (
                                    linkedWatchlists
                                        .slice(0, 2)
                                        .map(({ color }) => (
                                            <Bookmark
                                                size={16}
                                                key={color}
                                                fill={color}
                                                stroke="transparent"
                                                className="rotate-270 scale-[1.3] nth-of-type-2:z-[1] nth-of-type-2:absolute nth-of-type-2:left-[-1px]"
                                            />
                                        ))
                                ) : (
                                    <Bookmark
                                        size={16}
                                        className="rotate-270 scale-[1.3] fill-gray-500"
                                        stroke="transparent"
                                    />
                                )}
                            </div>
                        </TWPopoverTrigger>
                        <TWPopoverContent className="p-0 w-auto" align="start" alignOffset={20}>
                            {openedTickerData && (
                                <AddToWatchlistPopup
                                    openWatchlistModal={openWatchlistModal}
                                    tickerData={openedTickerData}
                                    onOpenInVisualizer={openVisualizer}
                                />
                            )}
                        </TWPopoverContent>
                    </TWPopover>
                )
            );
        },
        [
            watchlistMarkColors,
            setOpenedTickerId,
            userWatchlists,
            openWatchlistModal,
            openVisualizer,
            isSubActive,
            openedTickerData
        ]
    );

    const onRowClick = useCallback(
        (row: Row<Partial<ScreenerRecord>>) => {
            if (row.original.id) {
                console.log('here');
                if (isMobilePhone) {
                    setOpenedTickerId(row.original.id);
                } else {
                    openVisualizer(row.original as ScreenerRecord);
                }
            }
        },
        [isMobilePhone, openedTickerData]
    );

    // sync frontend and backend filters
    useEffect(() => {
        const filterControls: FilterControl<ScreenerCol>[] = [];
        let trendAlertType;

        if (globalFilter?.length) {
            filterControls.push({
                columnName: ScreenerCol.ID,
                operator: QueryOp.IN,
                query: { lower: globalFilter?.join(',') ?? null, upper: null }
            });
        }
        columnFilters.forEach((filter) => {
            const { id, value } = filter as UIFilter<ScreenerCol>;

            if (id === ScreenerCol.TREND_ALERT_TYPE) {
                trendAlertType = Array.isArray(value) ? value.join(',') : value;
                return;
            }

            const filterControl = filterOptions[id]?.getFilterControlsFromUIFilters?.(value);

            if (filterControl) {
                filterControls.push(filterControl);
            }
        });

        setScreenerSettings({
            filterControls,
            uiFilters: columnFilters as Array<UIFilter<ScreenerCol>>,
            globalFilter,
            sort: sorting.length
                ? [{ field: sorting[0].id as ScreenerCol, direction: sorting[0].desc ? SortDir.DESC : SortDir.ASC }]
                : [],
            trendAlertType,
            version: screenerSettingsVersion
        });
    }, [columnFilters, globalFilter, sorting, screenerSettingsVersion]);

    useEffect(() => {
        if (screenerSettings.globalFilter) {
            setGlobalFilter(screenerSettings.globalFilter);
        }
    }, [screenerSettings]);

    // IMPORTANT NOTE:
    // We use that effect to keep user settings in local storage updated
    // (in case if we change settings format or add/remove some fields we need to reset settings to avoid bugs)
    useEffect(() => {
        if (screenerSettings.version !== screenerSettingsVersion) {
            setScreenerSettings(defaultFilterState);
            setGlobalFilter(undefined);
            setSorting([]);
            setColumnFilters([]);
        }
    }, [screenerSettings, screenerSettingsVersion]);

    return (
        <>
            <GenericTable<ScreenerRecord, ScreenerCol>
                onTickerSearchChange={onTickerSearchChange}
                setIsSearchInputActive={setIsSearchInputActive}
                isSearchInputActive={isSearchInputActive}
                isFetching={isFetching}
                isRefetching={isRefetching}
                table={table}
                columnsTooltips={columnsTooltips}
                filterOptions={filterOptions}
                renderAdornment={renderAdornment}
                setOpenedRow={onRowClick}
                totalMatches={totalMatches}
                fetchNextPage={fetchNextPage}
                noTickerText="No tickers found"
                cellProps={{ trendsAiVersion }}
                useLoader={false}
            />
        </>
    );
}

export default ScreenerTable;
