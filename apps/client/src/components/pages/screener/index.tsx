import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { cn } from '@optionswatch/client/utils/cn';

import filterEmit from '@optionswatch/client/components/pages/visualizer/search-new/filter-emit';
import { useIsMobilePhone } from '@optionswatch/client/hooks';
import { screenerDataQAtom } from '@optionswatch/client/atom/screener';
import { EditWatchlistId } from '@optionswatch/common';
import { authSubscribedAtom } from '@optionswatch/client/atom/global';
import { screenerSearchAtom } from '@optionswatch/client/atom/screener/settings';

import { WatchlistModal } from '@optionswatch/client/components/common/watchlist-modal';
import { Spinner } from '@optionswatch/client/ui';
import { TopBar } from './TopBar';
import ScreenerTable from './Table';

function Screener() {
    const setScreenerSearch = useSetAtom(screenerSearchAtom);
    const isSubActive = useAtomValue(authSubscribedAtom);

    const isMobilePhone = useIsMobilePhone(835);

    const [isWatchlistModalOpened, setIsWatchlistModalOpened] = useState(false);
    const [isSubscribeModalOpened, setIsSubscribeModalOpened] = useState(false);
    const [defaultEditWatchlistId, setDefaultEditWatchlistId] = useState<EditWatchlistId>(undefined);

    const [{ data, fetchNextPage, isLoading: screenerDataLoading, isFetching, isRefetching, refetch }] =
        useAtom(screenerDataQAtom);
    const totalMatches = useMemo(() => data?.pages?.[0]?.totalCount ?? 0, [data]);
    const screenerRows = useMemo(() => data?.pages?.flatMap((page) => page?.data) ?? [], [data]);

    useEffect(() => {
        if (!isMobilePhone) {
            return;
        }

        const updateSearchFilterFromMobile = (val: string) => {
            setScreenerSearch(val);
        };

        updateSearchFilterFromMobile(filterEmit.get());
        filterEmit.on(updateSearchFilterFromMobile);

        return () => filterEmit.off(updateSearchFilterFromMobile);
    }, []);

    const toggleWatchlistModal = useCallback(() => {
        setIsWatchlistModalOpened((prev) => !prev);
    }, []);

    const openWatchlistModal = useCallback((defaultEditId?: EditWatchlistId) => {
        setIsWatchlistModalOpened(true);
        if (defaultEditId) {
            setDefaultEditWatchlistId(defaultEditId);
        }
    }, []);

    const resetDefaultWatchlistId = useCallback(() => {
        setDefaultEditWatchlistId(undefined);
    }, []);

    return (
        <div
            className={cn(
                'flex flex-col items-start justify-start w-[calc(100%_+_32px_+_24px)] ml-[-32px] relative',
                isSubActive ? 'h-full' : 'h-[calc(100%_-_64px)]',
                '[&_table>thead>tr:not(.filter-row)>th:last-of-type>div]:justify-end',
                'max-mobile:w-[calc(100%_+_32px)] max-mobile:ml-[-16px] max-mobile:mt-0'
            )}
        >
            {screenerDataLoading ? (
                <Spinner size={32} className="m-auto" />
            ) : (
                <>
                    <TopBar toggleWatchlistModal={toggleWatchlistModal} isLoading={isRefetching} refetch={refetch} />
                    <ScreenerTable
                        data={screenerRows}
                        fetchNextPage={fetchNextPage}
                        isFetching={isFetching}
                        isRefetching={isRefetching}
                        totalMatches={totalMatches}
                        openWatchlistModal={openWatchlistModal}
                        setIsSubscribeModalOpened={setIsSubscribeModalOpened}
                    />
                    {isWatchlistModalOpened && (
                        <WatchlistModal
                            onClose={toggleWatchlistModal}
                            defaultEditWatchlistId={defaultEditWatchlistId}
                            resetDefaultWatchlistId={resetDefaultWatchlistId}
                        />
                    )}
                </>
            )}
        </div>
    );
}

export default Screener;
