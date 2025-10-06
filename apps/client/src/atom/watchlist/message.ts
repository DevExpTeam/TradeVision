import { REQUEST_STATUS } from '@optionswatch/common';
import { WatchlistMessage } from '@optionswatch/common';
import { atom } from 'jotai';
import { atomEffect } from 'jotai-effect';
import { addWatchlistItemMAtom, deleteWatchlistItemMAtom, inputWItemStringAtom } from './item';
import { bulkUpdateWatchlistMAtom, createWatchlistMAtom, deleteWatchlistMAtom, updateWatchlistMAtom } from './list';

/** Watchlist messages */
export const watchlistMessagesAtom = atom<Array<WatchlistMessage>>([]);

const addWatchlistMessageAtom = atom(
    null,
    (get, set, { type, content }: Pick<WatchlistMessage, 'type' | 'content'>) => {
        set(watchlistMessagesAtom, [
            ...get(watchlistMessagesAtom),
            {
                id: Date.now(),
                type,
                content
            }
        ]);
    }
);

export const removeWatchlistMessageAtom = atom(null, (get, set, id: number) => {
    set(
        watchlistMessagesAtom,
        get(watchlistMessagesAtom).filter((message) => message.id !== id)
    );
});

// Effect atoms
const deleteWatchlistMessageEAtom = atomEffect((get, set) => {
    const { status } = get(deleteWatchlistMAtom);
    if (status === REQUEST_STATUS.Success) {
        set(addWatchlistMessageAtom, {
            type: REQUEST_STATUS.Success,
            content: 'Watchlist deleted'
        });
    }
    if (status === REQUEST_STATUS.Error) {
        set(addWatchlistMessageAtom, {
            type: REQUEST_STATUS.Error,
            content: 'Watchlist deletion failed'
        });
    }
});

const bulkUpdateWatchlistMessageEAtom = atomEffect((get, set) => {
    const { status } = get(bulkUpdateWatchlistMAtom);
    if (status === REQUEST_STATUS.Success) {
        set(addWatchlistMessageAtom, {
            type: REQUEST_STATUS.Success,
            content: 'Watchlist(s) updated'
        });
    }
    if (status === REQUEST_STATUS.Error) {
        set(addWatchlistMessageAtom, {
            type: REQUEST_STATUS.Error,
            content: 'Watchlist(s) update failed'
        });
    }
});

const updateWatchlistMessageEAtom = atomEffect((get, set) => {
    const { status } = get(updateWatchlistMAtom);
    if (status === REQUEST_STATUS.Success) {
        set(addWatchlistMessageAtom, {
            type: REQUEST_STATUS.Success,
            content: 'Watchlist updated'
        });
    }
    if (status === REQUEST_STATUS.Error) {
        set(addWatchlistMessageAtom, {
            type: REQUEST_STATUS.Error,
            content: 'Watchlist update failed'
        });
    }
});

const createWatchlistMessageEAtom = atomEffect((get, set) => {
    const { status } = get(createWatchlistMAtom);
    if (status === REQUEST_STATUS.Success) {
        set(addWatchlistMessageAtom, {
            type: REQUEST_STATUS.Success,
            content: 'Watchlist created'
        });
    }
    if (status === REQUEST_STATUS.Error) {
        set(addWatchlistMessageAtom, {
            type: REQUEST_STATUS.Error,
            content: 'Watchlist creation failed'
        });
    }
});

const addWatchlistItemMessageEAtom = atomEffect((get, set) => {
    const { data, status } = get(addWatchlistItemMAtom);
    if (status === REQUEST_STATUS.Success) {
        // RESET INPUT STRING
        set(inputWItemStringAtom, '');
        const result = (data as any).data?.data;
        if (result) {
            const missingMsg = result.missing.length
                ? `${result.missing.length} missing: ${result.missing.join(', ')}`
                : '';
            const existingMsg = result.existing.length
                ? `${result.existing.length} existing: ${result.existing.join(', ')}`
                : '';

            set(addWatchlistMessageAtom, {
                type: result.missing.length ? REQUEST_STATUS.Error : REQUEST_STATUS.Success,
                content: `${result.added_size} watchlist item(s) added. ${missingMsg} ${existingMsg}`
            });
        }
    }
    if (status === REQUEST_STATUS.Error) {
        set(addWatchlistMessageAtom, {
            type: REQUEST_STATUS.Error,
            content: 'Error adding watchlist item(s). Try again later.'
        });
    }
});

const deleteWatchlistItemMessageEAtom = atomEffect((get, set) => {
    const { status } = get(deleteWatchlistItemMAtom);
    if (status === REQUEST_STATUS.Success) {
        set(addWatchlistMessageAtom, {
            type: REQUEST_STATUS.Success,
            content: 'Watchlist item(s) deleted'
        });
    }
    if (status === REQUEST_STATUS.Error) {
        set(addWatchlistMessageAtom, {
            type: REQUEST_STATUS.Error,
            content: 'Watchlist item(s) deletion failed.'
        });
    }
});

export const watchlistMessagesEAtom = atom((get) => {
    get(deleteWatchlistMessageEAtom);
    get(bulkUpdateWatchlistMessageEAtom);
    get(createWatchlistMessageEAtom);
    get(addWatchlistItemMessageEAtom);
    get(deleteWatchlistItemMessageEAtom);
    get(updateWatchlistMessageEAtom);
});
