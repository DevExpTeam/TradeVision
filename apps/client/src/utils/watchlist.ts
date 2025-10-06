import { Watchlist, WatchlistItemAddedResponse } from '@optionswatch/common';
import { watchlistMarkColors } from '../constants/watchlist';

export const getNewWatchlistColor = (watchlists: Watchlist[]): string =>
    watchlists.length >= watchlistMarkColors.length
        ? getRandomColor()
        : watchlistMarkColors.filter((color) => !watchlists.find((watchlist) => watchlist.color === color))[0];

export const getRandomColor = () => {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) {
        color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
};

export const getAddWatchlistItemsToastMessage = (resData: WatchlistItemAddedResponse['data']) => {
    return (
        resData &&
        `Added ${resData.added_size} ticker(s). ${
            resData.missing.length > 0 ? `Missing ticker(s): ${resData.missing.join(', ')}. ` : ''
        }${resData.existing.length > 0 ? `Existing ticker(s): ${resData.existing.join(', ')}` : ''}`
    );
};
