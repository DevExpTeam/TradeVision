import { useAtom, useAtomValue } from 'jotai';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Row } from '@tanstack/react-table';

import { unusualDataQAtom, unusualSettingsAtom } from '@optionswatch/client/atom/unusual-trades';
import { EarningsAlertType, Tabs, UnusualTradeFilterCol, UnusualTradeRecord } from '@optionswatch/common';
import { authSubscribedAtom, marketOpenAtom } from '@optionswatch/client/atom/global';
import { useIsMobilePhone } from '@optionswatch/client/hooks';

import { TopBar } from './TopBar';
import { TickerModal } from './TickerModal';
import { ExplanationPopup } from './ExplanationPopup';
import { Table } from './Table';
import { cn } from '@optionswatch/client/utils/cn';
import { Spinner } from '@optionswatch/client/ui';

function Smart() {
    const marketOpen = useAtomValue(marketOpenAtom);
    const [{ data, fetchNextPage, isLoading: unusualTradesLoading, isFetching, isRefetching }] =
        useAtom(unusualDataQAtom);

    const [unusualSettings, setUnusualSettings] = useAtom(unusualSettingsAtom);

    const unusualTrades = useMemo(() => data?.pages?.flatMap((page) => page?.data) ?? [], [data]);

    const totalMatches = useMemo(() => data?.pages?.[0]?.total ?? 0, [data]);

    const isMobilePhone = useIsMobilePhone();
    const isSubActive = useAtomValue(authSubscribedAtom);

    const [openedRow, setOpenedRow] = useState<Row<Partial<UnusualTradeRecord>> | null>(null);
    const [globalFilter, setGlobalFilter] = useState(unusualSettings.globalFilter || undefined);
    const [resetPredefinedFilters, setResetPredefinedFilters] = useState(false);

    const excludeEarnings = useMemo(
        () => unusualSettings.excludeEarnings || 'include',
        [unusualSettings.excludeEarnings]
    );
    const excludeEtf = useMemo(() => unusualSettings.excludeEtf || undefined, [unusualSettings.excludeEtf]);
    const activeFilter = useMemo(() => unusualSettings.selectedTab || null, [unusualSettings.selectedTab]);

    const tickerInputRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (unusualSettings.globalFilter) {
            setGlobalFilter(unusualSettings.globalFilter);
        }
    }, [unusualSettings.globalFilter]);

    const onTabClick = useCallback(
        (id: typeof activeFilter) => {
            let selectedTab;
            const prev = unusualSettings.selectedTab;

            if (prev === id) {
                setResetPredefinedFilters(true);
                selectedTab = null;
            } else {
                selectedTab = id;
            }
            setUnusualSettings({
                ...unusualSettings,
                selectedTab
            });
            setGlobalFilter(undefined);
        },
        [unusualSettings]
    );

    const toggleEarningAlerts = useCallback(
        (type: EarningsAlertType) => {
            setUnusualSettings({
                ...unusualSettings,
                excludeEarnings: type
            });
        },
        [unusualSettings]
    );

    const toggleEtf = useCallback(
        (value) => {
            setUnusualSettings({
                ...unusualSettings,
                excludeEtf: value === 'Exclude' ? true : false
            });
        },
        [unusualSettings]
    );

    const onTickerSearchChange = useCallback(
        (tickerId: UnusualTradeFilterCol.TICKER) => {
            setUnusualSettings({
                ...unusualSettings,
                selectedTab: null
            });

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
        [unusualSettings]
    );

    const resetTab = useCallback(() => {
        setUnusualSettings({
            ...unusualSettings,
            selectedTab: null
        });
    }, [unusualSettings]);

    const closeTickerModal = useCallback(() => {
        setOpenedRow(null);
    }, []);

    return (
        <div
            className={cn(
                'v-flex items-start justify-start w-[calc(100%_+_32px_+_24px)] ml-[-32px] relative mt-4 max-mobile:w-[calc(100%_+_32px)] max-mobile:ml-[-16px] max-mobile:mt-0',
                isSubActive ? 'h-full' : 'h-[calc(100%_-_64px)]'
            )}
        >
            {unusualTradesLoading ? (
                <Spinner className="m-auto" />
            ) : (
                isSubActive && (
                    <>
                        <TopBar
                            selectedTab={activeFilter}
                            onTabClick={onTabClick}
                            excludeEarnings={excludeEarnings}
                            excludeEtf={!!excludeEtf}
                            toggleEarningAlerts={toggleEarningAlerts}
                            toggleEtf={toggleEtf}
                            marketOpen={marketOpen}
                            tickerInputRef={tickerInputRef}
                        />
                        {!isMobilePhone && <ExplanationPopup />}
                        {unusualTrades && (
                            <Table
                                data={unusualTrades}
                                globalFilter={globalFilter}
                                setGlobalFilter={setGlobalFilter}
                                setOpenedRow={setOpenedRow}
                                onTickerSearchChange={onTickerSearchChange}
                                fetchNextPage={fetchNextPage}
                                isFetching={isFetching}
                                isRefetching={isRefetching}
                                excludeEarnings={excludeEarnings}
                                excludeEtf={!!excludeEtf}
                                totalMatches={totalMatches}
                                selectedTab={activeFilter}
                                resetTab={resetTab}
                                resetPredefinedFilters={resetPredefinedFilters}
                                setResetPredefinedFilters={setResetPredefinedFilters}
                            />
                        )}
                    </>
                )
            )}
            {openedRow && <TickerModal row={openedRow.original as UnusualTradeRecord} onClose={closeTickerModal} />}
        </div>
    );
}

export default Smart;
