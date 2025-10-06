import React, { FC, useCallback, useMemo, useRef } from 'react';
import { useAtom, useAtomValue } from 'jotai';

import {
    addWatchlistItemMAtom,
    allWatchlistsQAtom,
    deleteWatchlistItemMAtom
} from '@optionswatch/client/atom/watchlist';
import { EditWatchlistId, Watchlist } from '@optionswatch/common';
import { ScreenerRecord } from '@optionswatch/common';
import { authSubscribedAtom } from '@optionswatch/client/atom/global';
import { Bookmark, MoveUp, Pencil, Plus } from 'lucide-react';
import { TWButton, TWCheckbox } from '@optionswatch/client/ui';
import { cn } from '@optionswatch/client/utils/cn';

interface IProps {
    openWatchlistModal: (defaultEditId?: EditWatchlistId) => void;
    tickerData: Partial<ScreenerRecord>;
    onOpenInVisualizer: (row: ScreenerRecord) => void;
}

export const AddToWatchlistPopup: FC<IProps> = ({ openWatchlistModal, tickerData, onOpenInVisualizer }) => {
    const popupRef = useRef(null);

    const { data: watchLists } = useAtomValue(allWatchlistsQAtom);
    const userWatchlists = useMemo(() => watchLists?.filter(({ isPublic }) => !isPublic), [watchLists]);

    const [{ mutate: addItems }] = useAtom(addWatchlistItemMAtom);
    const [{ mutate: deleteWatchlistItem }] = useAtom(deleteWatchlistItemMAtom);
    const isSubActive = useAtomValue(authSubscribedAtom);
    const onRowClick = useCallback(
        (id: Watchlist['id']) => {
            if (!tickerData.id) {
                return;
            }
            const tickerExistInWatchlist = tickerData.watchlistIdArr?.find(({ watchlistId }) => watchlistId === id);
            if (tickerExistInWatchlist) {
                deleteWatchlistItem({
                    id,
                    item_id: tickerData.id
                });
            } else {
                addItems({ id, tickerString: tickerData.id });
            }
        },
        [tickerData]
    );

    return (
        <>
            <div
                className="v-flex rounded-md bg-gray-900 py-2 min-w-50 max-w-[250px] max-mobile:max-w-none max-mobile:h-full max-mobile:overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
                ref={popupRef}
            >
                <div className="hidden gap-2 my-4 mx-3 max-mobile:v-flex">
                    <p className="text-lg font-bold">{tickerData.name}</p>
                </div>
                <div className="v-flex w-full max-mobile:mb-20">
                    <div className="v-flex w-full">
                        <p className="text-xs hidden max-mobile:visible">Watchlist</p>
                        {userWatchlists?.map(({ id, name, color }) => {
                            const tickerExistInWatchlist = tickerData.watchlistIdArr?.find(
                                ({ watchlistId }) => watchlistId === id
                            );

                            return (
                                <div
                                    className="flex items-center cursor-pointer w-full gap-2 py-[7px] px-3 hover-transition hover:opacity-80 max-mobile:px-4 max-mobile:h-10"
                                    key={id}
                                    onClick={() => onRowClick(id)}
                                >
                                    <Bookmark
                                        className="rotate-270 scale-[1.3]"
                                        size={14}
                                        fill={color}
                                        stroke="transparent"
                                    />
                                    <p className="text-xs">{name}</p>
                                    <TWCheckbox
                                        checked={!!tickerExistInWatchlist}
                                        name={id}
                                        className="ml-auto justify-end p-0 hover:ring-0"
                                    />
                                </div>
                            );
                        })}
                    </div>
                    <div className="v-flex w-full max-mobile">
                        <p className="text-xs hidden max-mobile:visible">Actions</p>
                        <div
                            key="create_new"
                            className={cn(
                                'flex items-center cursor-pointer w-full gap-2 py-[7px] px-3 hover-transition hover:opacity-80 max-mobile:px-4 max-mobile:h-10',
                                userWatchlists?.length && 'border-t border-t-[#292B32]'
                            )}
                            onClick={() => {
                                if (isSubActive) {
                                    openWatchlistModal('new');
                                }
                                // onClose();
                            }}
                        >
                            <Plus size={14} className="stroke-gray-500 scale-[1.3]" />
                            <p className="text-xs">Create new</p>
                        </div>
                        <div
                            className={cn(
                                'flex items-center cursor-pointer w-full gap-2 py-[7px] px-3 hover-transition hover:opacity-80 max-mobile:px-4 max-mobile:h-10'
                            )}
                            key="edit"
                            onClick={() => {
                                openWatchlistModal();
                                // onClose();
                            }}
                        >
                            <Pencil size={14} className="stroke-gray-500" />
                            <p className="text-xs">Edit watchlists</p>
                        </div>
                    </div>
                </div>
                <TWButton
                    className="hidden py-2.5 px-4 w-[calc(100%_-_32px)] mx-auto h-10 fixed bottom-4 left-4 bg-gray-800 max-mobile:flex"
                    variant="secondary"
                    onClick={() => onOpenInVisualizer(tickerData as ScreenerRecord)}
                >
                    <p className="text-sm/5 font-medium">Open in visualizer</p>
                    <MoveUp size={16} className="rotate-45 stroke-gray-500" />
                </TWButton>
            </div>
        </>
    );
};
