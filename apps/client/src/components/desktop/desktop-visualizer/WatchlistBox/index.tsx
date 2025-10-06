import { useAtom, useAtomValue } from 'jotai';
import { isNil } from 'lodash';
import { FC, useCallback, useMemo } from 'react';

import {
    addWatchlistItemMAtom,
    visualizerExpandedWatchlistAtom,
    watchlistsScreenerDataWithoutSettingsQueriesAtom
} from '@optionswatch/client/atom/watchlist';
import { EditWatchlistId, ScreenerTickerName, Watchlist } from '@optionswatch/common';

import { TickersList } from '@optionswatch/client/components/common/watchlist-modal/TickerList';
import { ChevronDown, Settings } from 'lucide-react';
import { localTickerAtom } from '../../../../atom/visualizer';
import {
    TWButton,
    TWCollapsible,
    TWCollapsibleContent,
    TWTooltip,
    TWTooltipContent,
    TWTooltipTrigger,
    useToast
} from '../../../../ui';
import { TWTooltipWrappedText } from '../../../../ui/tooltip-wrapped-text';
import { cn } from '../../../../utils/cn';
import EditIcon from '../../../common/icons/edit';
import PlusIcon from '../../../common/icons/plus';
import WatchlistIcon from '../../../common/icons/watchlist';
import { getAddWatchlistItemsToastMessage } from '@optionswatch/client/utils/watchlist';

interface IProps {
    watchLists: Watchlist[];
    openWatchlistModal: (defaultEditId?: EditWatchlistId) => void;
    openVisualizer: (row: ScreenerTickerName) => void;
    toggleWatchlistModal: () => void;
}

export const WatchlistBox: FC<IProps> = ({ watchLists, openWatchlistModal, openVisualizer, toggleWatchlistModal }) => {
    const watchlistsScreenerDataArray = useAtomValue(watchlistsScreenerDataWithoutSettingsQueriesAtom);
    const [expandedWatchlistId, setExpandedWatchlistId] = useAtom(visualizerExpandedWatchlistAtom);
    const userWatchlists = useMemo(() => watchLists?.filter(({ isPublic }) => !isPublic), [watchLists]);
    const expandedWatchlist = useMemo(() => {
        const expandedWatchlist = watchlistsScreenerDataArray?.find(
            ({ watchlistId }) => watchlistId === expandedWatchlistId
        );

        return expandedWatchlist;
    }, [expandedWatchlistId, watchlistsScreenerDataArray]);

    const currentTicker = useAtomValue(localTickerAtom);

    const onWatchlistAccordionChange = useCallback(
        (id: Watchlist['id']) => {
            if (id !== expandedWatchlistId) {
                setExpandedWatchlistId(id);
            } else {
                setExpandedWatchlistId(undefined);
            }
        },
        [expandedWatchlistId]
    );

    const [{ mutate: addItems }] = useAtom(addWatchlistItemMAtom);

    const ticker = useAtomValue(localTickerAtom);
    const { toast } = useToast();
    return (
        <div className="flex flex-col h-full min-h-0">
            {userWatchlists?.length ? (
                <>
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-medium text-palette-gray-400 py-4">
                            Watchlists <span className="text-palette-gray-500">• {userWatchlists.length}</span>
                        </h3>
                        <Settings
                            className="w-4 h-4 text-palette-gray-500 cursor-pointer"
                            onClick={toggleWatchlistModal}
                        />
                    </div>
                    <div className="flex flex-col h-full overflow-y-auto">
                        {userWatchlists.map(({ id, name, color }) => {
                            const watchlistScreenerData = watchlistsScreenerDataArray?.find(
                                ({ watchlistId }) => watchlistId === id
                            );

                            const isCurrentTickerInWatchlist = !!watchlistsScreenerDataArray
                                ?.find(({ watchlistId }) => watchlistId === id)
                                ?.rows?.find(({ id }) => id === ticker);
                            return (
                                <TWCollapsible
                                    key={id}
                                    open={id === expandedWatchlistId && expandedWatchlist?.watchlistId === id}
                                    className="py-2 border-t border-palette-gray-600"
                                >
                                    <div
                                        className="flex items-center cursor-pointer sticky top-0 z-10 bg-palette-black gap-1 rounded-sm hover:bg-palette-gray-700  px-1"
                                        onClick={() => onWatchlistAccordionChange(id)}
                                    >
                                        <WatchlistIcon style={{ color }} />
                                        <div
                                            className={cn(
                                                'text-sm font-medium flex gap-1 flex-1 min-w-0',
                                                id !== expandedWatchlistId && 'text-palette-gray-400'
                                            )}
                                        >
                                            {name && (
                                                <div className="flex-1 min-w-0">
                                                    <TWTooltipWrappedText
                                                        text={name}
                                                        className={cn(
                                                            'overflow-hidden whitespace-nowrap text-ellipsis w-full block text-sm font-medium text-palette-gray-400 cursor-pointer text-left',
                                                            expandedWatchlist?.watchlistId === id &&
                                                                'text-palette-white'
                                                        )}
                                                    />
                                                </div>
                                            )}
                                            <span className="text-palette-gray-500">{`${
                                                watchlistScreenerData?.totalCount || ''
                                            }`}</span>
                                        </div>
                                        <div className="flex items-center ml-auto">
                                            <TWTooltip>
                                                <TWTooltipContent side="left">
                                                    {isCurrentTickerInWatchlist
                                                        ? `${ticker} already added to ${name}`
                                                        : `Add ${ticker} to ${name}`}
                                                </TWTooltipContent>
                                                <TWTooltipTrigger>
                                                    <div
                                                        onClick={
                                                            isCurrentTickerInWatchlist
                                                                ? (e) => e.stopPropagation()
                                                                : undefined
                                                        }
                                                    >
                                                        <TWButton
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                if (ticker && !isCurrentTickerInWatchlist) {
                                                                    addItems({
                                                                        tickerString: ticker,
                                                                        id,
                                                                        revalidateTickerData: true,
                                                                        onSuccess: (resData) =>
                                                                            resData &&
                                                                            toast({
                                                                                title: '',
                                                                                description:
                                                                                    getAddWatchlistItemsToastMessage(
                                                                                        resData
                                                                                    )
                                                                            })
                                                                    });
                                                                }
                                                            }}
                                                            disabled={!ticker || isCurrentTickerInWatchlist}
                                                            variant="reset"
                                                            size="icon"
                                                            className="text-palette-gray-500"
                                                        >
                                                            <PlusIcon />
                                                        </TWButton>
                                                    </div>
                                                </TWTooltipTrigger>
                                            </TWTooltip>
                                            <TWButton
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    openWatchlistModal(id);
                                                }}
                                                variant="reset"
                                                size="icon"
                                            >
                                                <EditIcon />
                                            </TWButton>
                                            <div className="w-[1px] h-4 bg-palette-gray-600" />
                                            <TWButton variant="reset" size="icon" className="w-4 h-4 ml-1">
                                                <ChevronDown
                                                    className={cn(
                                                        'text-palette-gray-500',
                                                        id === expandedWatchlistId && 'rotate-180'
                                                    )}
                                                    size={16}
                                                />
                                            </TWButton>
                                        </div>
                                    </div>
                                    <TWCollapsibleContent
                                        className="overflow-y-auto"
                                        style={{
                                            maxHeight: `calc(100% - 28px)`
                                        }}
                                    >
                                        <div className="py-2">
                                            {expandedWatchlist?.rows && (
                                                <TickersList
                                                    rows={expandedWatchlist?.rows}
                                                    totalMatches={expandedWatchlist.totalCount}
                                                    fetchNextPage={expandedWatchlist.fetchNextPage}
                                                    isRefetching={expandedWatchlist.isRefetching}
                                                    showEmpty={false}
                                                    renderRow={(
                                                        { id, name, stockPriceCurrent, percentChange },
                                                        ref
                                                    ) => (
                                                        <div
                                                            key={id}
                                                            onClick={() => openVisualizer({ id, name })}
                                                            ref={ref}
                                                            className={cn(
                                                                'grid grid-cols-[1fr_6fr_2fr] items-center gap-4 w-full cursor-pointer p-2 rounded-md mb-1 hover:bg-palette-gray-700',
                                                                !isNil(percentChange) &&
                                                                    (percentChange > 0
                                                                        ? 'bg-palette-green-900'
                                                                        : 'bg-palette-red-900'),
                                                                currentTicker === id && 'bg-palette-gray-700'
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
                                                                            currentTicker === id && 'text-palette-white'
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
                                                    )}
                                                />
                                            )}
                                        </div>
                                    </TWCollapsibleContent>
                                </TWCollapsible>
                            );
                        })}
                    </div>
                </>
            ) : (
                <div className="flex flex-col items-center justify-center h-full gap-4 p-4">
                    <div className="flex items-center justify-center p-4 rounded-full bg-palette-gray-700">
                        <WatchlistIcon />
                    </div>
                    <h3 className="text-lg font-semibold">Create your first watchlist</h3>
                    <p className="text-sm text-palette-gray-400 text-center">
                        {`Track your favorite options, stay updated on market\ntrends, and make informed decisions. Start your\nwatchlist now and control your trades!`}
                    </p>
                    <TWButton variant="primaryNew" onClick={() => openWatchlistModal('new')}>
                        Create new watchlist
                    </TWButton>
                </div>
            )}
        </div>
    );
};
