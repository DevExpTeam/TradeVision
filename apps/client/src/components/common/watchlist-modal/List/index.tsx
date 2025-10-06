import React, { Dispatch, FC, SetStateAction } from 'react';
import { DndContext, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';

import { EditWatchlistId, Watchlist } from '@optionswatch/common';

import { Row } from '../Row';

import { ReactComponent as PlusIcon } from '../../../../../public/images/plus.svg';
import { cn } from '../../../../utils/cn';

interface IProps {
    onEditClick: (id: EditWatchlistId, name?: string | undefined) => void;
    ableToCreateWatchlist: boolean;
    onDragEndHandle: (e: DragEndEvent) => void;
    sortableWatchlistCopy: Watchlist[] | null;
    setDeleteWatchlist: Dispatch<SetStateAction<Pick<Watchlist, 'id' | 'name'> | null>>;
    userWatchlists: Watchlist[] | undefined;
}

export const List: FC<IProps> = ({
    onEditClick,
    ableToCreateWatchlist,
    onDragEndHandle,
    sortableWatchlistCopy,
    setDeleteWatchlist,
    userWatchlists
}) => {
    return (
        <div className="flex flex-col gap-2">
            <div
                className={cn(
                    'flex items-center gap-2 p-2 relative rounded-sm bg-palette-gray-800 cursor-pointer h-12',
                    !ableToCreateWatchlist && 'opacity-50'
                )}
                onClick={() => {
                    if (ableToCreateWatchlist) {
                        onEditClick('new');
                    }
                }}
            >
                <PlusIcon />
                <span className="text-sm">Create watchlist</span>
            </div>
            <DndContext onDragEnd={onDragEndHandle}>
                {sortableWatchlistCopy?.map((item) => (
                    <SortableContext
                        key={item.id}
                        items={sortableWatchlistCopy.map((r) => r.id)}
                        strategy={verticalListSortingStrategy}
                    >
                        <Row
                            item={item}
                            onEditClick={onEditClick}
                            setDeleteWatchlist={setDeleteWatchlist}
                            watchlistsAmount={userWatchlists?.length ?? 0}
                        />
                    </SortableContext>
                ))}
            </DndContext>
        </div>
    );
};
