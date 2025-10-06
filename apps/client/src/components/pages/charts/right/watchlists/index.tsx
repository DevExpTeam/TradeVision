import { localTickerAtom, recentTickersQAtom } from '@optionswatch/client/atom/visualizer/shared';
import { allWatchlistsQAtom, getWatchlistsScreenerDataQueriesEAtom } from '@optionswatch/client/atom/watchlist';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { useRouter } from 'next/router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { EditWatchlistId, ScreenerTickerName } from '../../../../../../../../libs/common/src';
import { WatchlistBox } from '../../../../desktop/desktop-visualizer/WatchlistBox';

import { WatchlistModal } from '@optionswatch/client/components/common/watchlist-modal';
import { ChevronDown } from 'lucide-react';
import { TWCollapsible, TWCollapsibleContent, TWCollapsibleTrigger } from '../../../../../ui/collapsible';
import { Spinner } from '../../../../../ui/spinner';
import { TWTooltipWrappedText } from '../../../../../ui/tooltip-wrapped-text';
import { cn } from '../../../../../utils/cn';
import { isNil } from 'lodash';

export const Watchlists = () => {
    const router = useRouter();

    const [recentTickersOpen, setRecentTickersOpen] = useState(false);

    const localTicker = useAtomValue(localTickerAtom);
    const setLocalTicker = useSetAtom(localTickerAtom);

    const { data: watchLists, isLoading: isWatchlistsLoading } = useAtomValue(allWatchlistsQAtom);
    const {
        data: recentTickers,
        isLoading: isRecentTickersLoading,
        refetch: refetchRecentTickers
    } = useAtomValue(recentTickersQAtom);

    useAtom(getWatchlistsScreenerDataQueriesEAtom);

    const isLoading = useMemo(
        () => isWatchlistsLoading || isRecentTickersLoading,
        [isWatchlistsLoading, isRecentTickersLoading]
    );

    useEffect(() => {
        refetchRecentTickers();
    }, [localTicker]);

    const [isWatchlistModalOpened, setIsWatchlistModalOpened] = useState(false);
    const [defaultEditWatchlistId, setDefaultEditWatchlistId] = useState<EditWatchlistId>(undefined);

    const toggleWatchlistModal = useCallback(() => {
        setIsWatchlistModalOpened((prev) => !prev);
    }, []);

    const resetDefaultWatchlistId = useCallback(() => {
        setDefaultEditWatchlistId(undefined);
    }, []);

    const openWatchlistModal = useCallback((defaultEditId?: EditWatchlistId) => {
        setIsWatchlistModalOpened(true);
        if (defaultEditId) {
            setDefaultEditWatchlistId(defaultEditId);
        }
    }, []);

    const openVisualizer = async (row: ScreenerTickerName) => {
        router.replace({
            pathname: router.pathname,
            query: {
                ...router.query,
                ticker: row.id
            }
        });

        setLocalTicker(row.id);
    };

    return (
        <div className="w-[450px] h-full  flex flex-col overflow-hidden px-4 select-none">
            {isLoading ? (
                <div className="w-full h-full flex items-center justify-center">
                    <Spinner />
                </div>
            ) : (
                <>
                    {!!recentTickers?.length && (
                        <>
                            <TWCollapsible
                                open={recentTickersOpen}
                                onOpenChange={setRecentTickersOpen}
                                className="data-[state=open]:[&_svg]:rotate-180"
                            >
                                <div
                                    className="flex items-center justify-between cursor-pointer"
                                    onClick={() => setRecentTickersOpen(!recentTickersOpen)}
                                >
                                    <span className="text-sm font-medium text-palette-gray-400 py-4">Recent</span>
                                    <TWCollapsibleTrigger asChild>
                                        <ChevronDown size={16} className="text-gray-500" />
                                    </TWCollapsibleTrigger>
                                </div>
                                <TWCollapsibleContent>
                                    {/* {recentTickers.map(({ ticker, name }) => (
                                        <div
                                            key={`recent_${ticker}`}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                openVisualizer({ id: ticker, name });
                                            }}
                                            // className={cn(
                                            //     'flex items-center justify-start cursor-pointer p-1 w-full gap-2 rounded-md mb-1',
                                            //     localTicker === ticker && 'bg-palette-gray-700'
                                            // )}
                                            className={cn(
                                                'grid grid-cols-[1fr_6fr_2fr] items-center gap-4 w-full cursor-pointer py-1 px-2 rounded-md mb-1 hover:bg-palette-gray-700',
                                                // TODO: add percent change
                                                // !isNil(percentChange) &&
                                                //     (percentChange > 0 ? 'bg-palette-green-900' : 'bg-palette-red-900'),
                                                ticker === localTicker && 'bg-palette-gray-700'
                                            )}
                                        >
                                            <div
                                                className={cn(
                                                    'w-20 h-6 rounded-sm bg-palette-gray-700 font-medium text-sm justify-center items-center flex',
                                                    // TODO: add percent change
                                                    // !isNil(percentChange) &&
                                                    //     (percentChange > 0
                                                    //         ? 'bg-palette-green-600'
                                                    //         : 'bg-palette-red-600')
                                                    ticker === localTicker && 'bg-palette-black'
                                                )}
                                            >
                                                {ticker}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                {name && (
                                                    <TWTooltipWrappedText
                                                        text={name}
                                                        className="overflow-hidden whitespace-nowrap text-ellipsis w-full block text-sm"
                                                    />
                                                )}
                                            </div>
                                        </div>
                                    ))} */}
                                    {recentTickers.map(({ id, name, stockPriceCurrent, percentChange }) => (
                                        <div
                                            key={id}
                                            onClick={() => openVisualizer({ id, name })}
                                            // ref={ref}
                                            className={cn(
                                                'grid grid-cols-[1fr_6fr_2fr] items-center gap-4 w-full cursor-pointer p-2 rounded-md mb-1 hover:bg-palette-gray-700',
                                                !isNil(percentChange) &&
                                                    (percentChange > 0 ? 'bg-palette-green-900' : 'bg-palette-red-900'),
                                                localTicker === id && 'bg-palette-gray-700'
                                            )}
                                        >
                                            <div
                                                className={cn(
                                                    'w-20 h-6 rounded-sm bg-palette-gray-700 font-medium text-sm justify-center items-center flex',
                                                    !isNil(percentChange) &&
                                                        (percentChange > 0
                                                            ? 'bg-palette-green-500'
                                                            : 'bg-palette-red-500')
                                                )}
                                            >
                                                {id}
                                            </div>
                                            {name && (
                                                <div className="flex-1 min-w-0">
                                                    <TWTooltipWrappedText
                                                        text={name}
                                                        className={cn(
                                                            'overflow-hidden whitespace-nowrap text-ellipsis w-full block text-sm font-medium text-palette-gray-400 cursor-pointer text-left',
                                                            localTicker === id && 'text-palette-white'
                                                        )}
                                                    />
                                                </div>
                                            )}
                                            <div className="flex items-end">
                                                {stockPriceCurrent && (
                                                    <span className="font-medium text-palette-white text-sm min-w-17 text-right">
                                                        {`$${stockPriceCurrent.toFixed(2)}`}
                                                    </span>
                                                )}
                                                {!isNil(percentChange) && (
                                                    <>
                                                        <span
                                                            className={cn(
                                                                'font-medium text-sm w-17 text-right',
                                                                percentChange === 0
                                                                    ? 'text-palette-white'
                                                                    : percentChange > 0
                                                                    ? 'text-palette-green-400'
                                                                    : 'text-palette-red-400'
                                                            )}
                                                        >
                                                            {`${
                                                                percentChange / 100 > 0 ? '+' : ''
                                                            }${percentChange.toFixed(2)}%`}
                                                        </span>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </TWCollapsibleContent>
                            </TWCollapsible>
                        </>
                    )}
                    <WatchlistBox
                        watchLists={watchLists || []}
                        openWatchlistModal={openWatchlistModal}
                        openVisualizer={openVisualizer}
                        toggleWatchlistModal={toggleWatchlistModal}
                    />
                </>
            )}

            {isWatchlistModalOpened && (
                <WatchlistModal
                    onClose={toggleWatchlistModal}
                    defaultEditWatchlistId={defaultEditWatchlistId}
                    resetDefaultWatchlistId={resetDefaultWatchlistId}
                />
            )}
        </div>
    );
};
