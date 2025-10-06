import { useAtom, useAtomValue } from 'jotai';
import { FC, use, useCallback, useMemo } from 'react';

import { allWatchlistsQAtom, deleteWatchlistMAtom } from '@optionswatch/client/atom/watchlist';
import { Watchlist } from '@optionswatch/common';

import { selectedWatchlistAtom } from '@optionswatch/client/atom/screener';
import { TWButton, TWModal, useToast } from '../../../ui';
import { TWModalContent } from '../../../ui/modal';

interface IProps extends Pick<Watchlist, 'id' | 'name'> {
    onClose: () => void;
}

export const DeleteModal: FC<IProps> = ({ onClose, id, name }) => {
    const [{ mutateAsync, isPending }] = useAtom(deleteWatchlistMAtom);
    const [selectedWatchlist, setSelectedWatchlist] = useAtom(selectedWatchlistAtom);
    const { data: watchLists } = useAtomValue(allWatchlistsQAtom);
    const publicWatchlists = useMemo(() => watchLists?.filter(({ isPublic }) => isPublic), [watchLists]);
    const { toast } = useToast();

    const setDefaultPublicWatchlist = useCallback(() => {
        const defaultWatchlist = publicWatchlists?.[0];
        if (defaultWatchlist) {
            setSelectedWatchlist(defaultWatchlist.id);
        }
    }, [publicWatchlists]);

    const deleteWatchlist = useCallback(async () => {
        await mutateAsync({
            id,
            onSuccess: () =>
                toast({
                    title: 'Success',
                    description: 'Watchlist deleted successfully'
                })
        });
        if (selectedWatchlist === id) {
            setDefaultPublicWatchlist();
        }
        onClose();
    }, [id, selectedWatchlist, setDefaultPublicWatchlist]);

    return (
        <TWModal open onOpenChange={onClose}>
            <TWModalContent className="max-w-[500px]">
                <div className="flex flex-col gap-4">
                    <h3 className="text-2xl font-bold">Are you sure?</h3>
                    <p className="text-sm text-gray-500">
                        {`Your watchlist `} <span>{`"${name}"`}</span>
                        {` and all of its contents will be permanently deleted and cannot be restored.`}
                    </p>
                </div>
                <div className="flex gap-4">
                    <div className="flex gap-4">
                        <TWButton variant="primaryNew" onClick={deleteWatchlist} disabled={isPending}>
                            Yes, delete
                        </TWButton>
                        <TWButton variant="secondaryNew" onClick={onClose} disabled={isPending}>
                            Cancel
                        </TWButton>
                    </div>
                </div>
            </TWModalContent>
        </TWModal>
    );
};
