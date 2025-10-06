import { useMemo } from 'react';
import { useAtom, useAtomValue } from 'jotai';
import { addWatchlistItemMAtom, allWatchlistsQAtom, createWatchlistMAtom } from '../atom/watchlist';
import { authSubscribedAtom } from '../atom/global';
import { getNewWatchlistColor } from '../utils/watchlist';

export const useWatchlists = () => {
    const [{ mutateAsync: createNewWatchlist, error: watchlistCreateError }] = useAtom(createWatchlistMAtom);
    const [{ mutate: addItems }] = useAtom(addWatchlistItemMAtom);

    const { data: watchLists } = useAtomValue(allWatchlistsQAtom);
    const isSubActive = useAtomValue(authSubscribedAtom);

    const userWatchlists = useMemo(() => watchLists?.filter(({ isPublic }) => !isPublic), [watchLists]);

    const ableToCreateWatchlist = useMemo(() => isSubActive, [isSubActive]);

    const createWatchlist = async (name) => {
        const watchlistData = { name, color: getNewWatchlistColor(userWatchlists || []) };
        const res = await createNewWatchlist(watchlistData);
        return res.data;
    };

    return { userWatchlists, ableToCreateWatchlist, createWatchlist, addItems };
};
