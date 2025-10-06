import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { FC } from 'react';

import { useIsMobilePhone } from '@optionswatch/client/hooks';
import { EditWatchlistId, Watchlist } from '@optionswatch/common';

import { EditIcon, Trash2Icon } from 'lucide-react';
import { ReactComponent as DotsIcon } from '../../../../public/images/dots.svg';
import { TWButton } from '../../../ui';
import { cn } from '../../../utils/cn';
import WatchlistIcon from '../icons/watchlist';

interface IProps {
    item: Watchlist;
    onEditClick: (id: EditWatchlistId, name?: Watchlist['name'] | undefined) => void;
    setDeleteWatchlist: (value: Pick<Watchlist, 'id' | 'name'> | null) => void;
    watchlistsAmount: number;
}

export const Row: FC<IProps> = ({ item, onEditClick, setDeleteWatchlist, watchlistsAmount }) => {
    const isMobilePhone = useIsMobilePhone(835);
    const { listeners, setNodeRef, transform, transition, active } = useSortable({
        id: item.id,
        disabled: !!isMobilePhone || watchlistsAmount < 2
    });

    return (
        <div
            className={cn(
                'flex items-center gap-2 p-2 relative rounded-sm bg-palette-gray-800 cursor-pointer',
                active?.id === item.id && 'z-10'
            )}
            onClick={() => {
                onEditClick(item.id, item.name);
            }}
            ref={setNodeRef}
            style={{ transform: CSS.Transform.toString(transform), transition }}
        >
            {watchlistsAmount > 1 && (
                <DotsIcon
                    className={cn(`absolute left-[-20px] cursor-grab`, active?.id === item.id && 'cursor-grabbing')}
                    {...listeners}
                />
            )}
            <WatchlistIcon />
            <span className="text-sm font-medium">{item.name}</span>
            <div className="flex items-center gap-2 ml-auto">
                <TWButton
                    size="icon"
                    variant={isMobilePhone ? 'primary' : 'ghost'}
                    onClick={() => {
                        onEditClick(item.id, item.name);
                    }}
                    className="text-palette-gray-500"
                >
                    <EditIcon className="w-4 h-4" />
                </TWButton>
                <TWButton
                    size="icon"
                    variant={'ghost'}
                    onClick={(e) => {
                        e.stopPropagation();
                        setDeleteWatchlist({ id: item.id, name: item.name });
                    }}
                    className="text-palette-gray-500"
                >
                    <Trash2Icon className="w-4 h-4" />
                </TWButton>
            </div>
        </div>
    );
};
