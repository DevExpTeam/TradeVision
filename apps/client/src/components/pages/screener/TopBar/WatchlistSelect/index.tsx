import React, { FC, useCallback, useEffect, useMemo } from 'react';
import { useAtom, useAtomValue } from 'jotai';
import { Bookmark, ChevronDown, Pencil } from 'lucide-react';

import { selectedWatchlistAtom } from '@optionswatch/client/atom/screener';
import { allWatchlistsQAtom } from '@optionswatch/client/atom/watchlist';
import { cn } from '@optionswatch/client/utils/cn';

import { TWSelect, TWSelectContent, TWSelectItem, TWSelectTrigger } from '@optionswatch/client/ui';

interface IProps {
    toggleWatchlistModal: () => void;
}

export const WatchlistSelect: FC<IProps> = ({ toggleWatchlistModal }) => {
    const [selectedWatchlist, setSelectedWatchlist] = useAtom(selectedWatchlistAtom);
    const { data: watchLists } = useAtomValue(allWatchlistsQAtom);

    const initialWatchlist = useMemo(() => watchLists && watchLists[0].id, [watchLists]);
    const currentWatchlist = useMemo(
        () => watchLists?.find(({ id }) => id === selectedWatchlist),
        [selectedWatchlist, watchLists]
    );

    useEffect(() => {
        // need this check since we changed selectedWatchlist format
        if ((selectedWatchlist && typeof selectedWatchlist !== 'string') || (!selectedWatchlist && initialWatchlist)) {
            setSelectedWatchlist(initialWatchlist);
        }
    }, [selectedWatchlist, initialWatchlist]);

    const onChange = useCallback((watchlist: typeof selectedWatchlist) => {
        setSelectedWatchlist(watchlist);
    }, []);

    return (
        <TWSelect value={selectedWatchlist} onValueChange={(v) => onChange(v)}>
            <TWSelectTrigger className="flex gap-1 items-center py-2 pr-0 pl-2.5 bg-gray-900 rounded-lg min-w-[95px] max-w-[300px] max-h-8 hover-transition cursor-pointer whitespace-nowrap hover:bg-[#0E0F12] lg:max-w-[250px] data-[state=open]:[&>svg.chevron]:rotate-180">
                <Bookmark size={16} className="fill-gray-500 stroke-gray-500" />
                <p className="text-xs/4 p-0 font-semibold max-w-[85%] overflow-hidden text-ellipsis text-gray-500 lg:max-w-[80%]">{`Watchlist: ${
                    currentWatchlist?.name ?? ''
                }`}</p>
                <ChevronDown size={16} className={cn('chevron', 'stroke-gray-500 hover-transition stroke-3 mr-2')} />
            </TWSelectTrigger>
            <TWSelectContent
                className="w-52"
                align="end"
                alignOffset={-9}
                side="bottom"
                sideOffset={6}
                useMobileFullscreen
            >
                <div className="hidden my-4 mx-3 max-mobile:flex">
                    <p className="text-lg font-bold">Watchlist</p>
                </div>
                <div
                    className="flex items-center gap-2 py-[7px] px-3 pb-3.5 hover-transition cursor-pointer relative hover:opacity-80 max-mobile:pb-[18px]"
                    onClick={() => {
                        toggleWatchlistModal();
                    }}
                >
                    <Pencil size={16} />
                    <p className="text-xs/4 font-semibold">Edit / Reorder watchlists</p>
                </div>
                {watchLists?.map(({ id, isPublic, name, color }) => (
                    <TWSelectItem
                        key={id}
                        value={id}
                        className={cn(
                            'flex max-w-[200px] items-center gap-2 py-[7px] px-3 hover-transition cursor-pointer relative hover:opacity-80 max-mobile:py-[11px] max-mobile:px-4 max-mobile:max-w-full',
                            !isPublic && 'pl-2.5'
                        )}
                    >
                        {!isPublic && <Bookmark size={18} fill={color} stroke="transparent" className="rotate-270" />}
                        <p className="text-xs/4 whitespace-nowrap text-ellipsis max-w-[70%] overflow-hidden max-mobile:text-sm">
                            {name}
                        </p>
                    </TWSelectItem>
                ))}
            </TWSelectContent>
        </TWSelect>
    );
};
