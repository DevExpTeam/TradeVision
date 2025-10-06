import { ScreenerCol, SortDir } from '../../constants';

export interface Watchlist {
    id: string;
    name: string;
    isPublic: boolean;
    order: number;
    color?: string;
    sort: WatchlistSort;
}

export interface WatchlistItem {
    screener_id: string;
    name: string;
    order: number;
}

export interface WatchlistToItemRecord {
    createdAt: number;
    updatedAt: number;
    watchlist_id: string;
    watchlist_item_id: string;
    name: string;
    order: number;
    notes: string | null;
}

export type WatchlistMessage = {
    id: number;
    type: 'success' | 'error';
    content: string;
};

export type WatchlistItemAddedResponse = {
    data: {
        added_size: number;
        missing: Array<string>;
        existing: Array<string>;
    };
};

export type EditWatchlistId = 'new' | Watchlist['id'] | undefined;

export type Step = 1 | 2;

export enum WatchlistSortOption {
    NAME = ScreenerCol.NAME,
    ID = ScreenerCol.ID,
    // DATE_ADDED = 'date_added',
    CURRENT_CHANGE = ScreenerCol.PERCENT_CHANGE,
    CURRENT_PRICE = ScreenerCol.STOCK_PRICE,
    MARKET_CAP = ScreenerCol.MARKET_CAP
}

export type WatchlistSort = {
    field: WatchlistSortOption;
    direction: SortDir;
};

export const watchlistDefaultSort = { field: WatchlistSortOption.MARKET_CAP, direction: SortDir.DESC };

export const watchlistDefaultSortJSON = JSON.stringify(watchlistDefaultSort);
