import { tickerNameListAggAtom } from '@optionswatch/client/atom/screener';
import { ClientRoutes, STOCK_CHART_BOTTOM_BAR_HEIGHT, STOCK_CHART_TOP_BAR_HEIGHT } from '@optionswatch/common';
import { getTickerNameListApi } from '@optionswatch/utils';
import { atom } from 'jotai';
import { atomEffect } from 'jotai-effect';
import { atomWithQuery } from 'jotai-tanstack-query';
import Router from 'next/router';
import { isMobileAtom } from '../../../global';
import { expirationDateAtom, expirationDatesAtom, leftPanelContainerAtom, leftPanelDimensionAtom } from '../../shared';
import { initialExpirationDateAtom, localTickerAtom } from '../../shared/base';
import { filterScreenerRows } from '@optionswatch/client/utils/screener';

const leftPanelResizeEAtom = atomEffect((get, set) => {
    const container = get(leftPanelContainerAtom);
    if (container) {
        const isMobile = get(isMobileAtom);
        const handler = () => {
            const { width, height } = container.getBoundingClientRect();
            set(leftPanelDimensionAtom, {
                width,
                height: height - (isMobile ? 0 : STOCK_CHART_BOTTOM_BAR_HEIGHT + STOCK_CHART_TOP_BAR_HEIGHT)
            });
        };
        window.addEventListener('resize', handler);
        handler();
        return () => window.removeEventListener('resize', handler);
    }
});

// const prefetchOptionChainEAtom = atomEffect((get, set) => {
//     const { prefetch: isPrefetch } = get(initStateAtom);
//     if (isPrefetch) return;
//     const queryClient = get(queryClientAtom);
//     const [expirationDate, ticker] = [get(expirationDateAtom), get(screenerRowAtom)?.id];
//     if (!ticker || !expirationDate) return;
//     const expirationDates = get(expirationDatesAtom);
//     if (!expirationDates) return;
//     const filteredExpirationDates = expirationDates.filter((date) => date !== expirationDate).slice(0, 7);
//     const isSubscribed = get(authSubscribedAtom);
//     const authSessionToken = get(authSessionTokenAtom);

//     const userId = get(authAtom)?.session?.user?.id;

//     // const strikesQueryArr = getOptionStrikeQueryArray({
//     //     ticker,
//     //     expirationDateArray: filteredExpirationDates,
//     //     authSessionToken,
//     //     userId
//     // });
//     // strikesQueryArr.forEach((strikesQuery) => {
//     //     queryClient.prefetchQuery(strikesQuery);
//     // });

//     const viewType = get(visualizerViewTypeAtom);

//     const optionChainQueryArr = getOptionChainQueryArray({
//         ticker,
//         expirationDateArray: filteredExpirationDates,
//         isSubscribed,
//         authSessionToken,
//         viewType,
//         userId
//     });
//     optionChainQueryArr.forEach((optionChainQuery) => {
//         queryClient.prefetchQuery(optionChainQuery);
//     });
//     set(initStateAtom, { prefetch: true });
// });

// const visualizerViewEAtom = atomEffect((get, set) => {
//     const selectedRow = get(screenerRowAtom);
//     if (!selectedRow || selectedRow?.hasOptions) {
//         return;
//     }

//     const viewType = get(visualizerViewTypeAtom);
//     if (!selectedRow?.hasOptions) {
//         set(visualizerViewTypeAtom, VisualizerViewType.NEWS);
//     }
// });

/**
 *   Hydrates the expiration date, if it is provided in the URL.
 */
const initialExpirationDateEAtom = atomEffect((get, set) => {
    const expirationDate = get(initialExpirationDateAtom);
    if (!expirationDate) return;
    const expirationDates = get(expirationDatesAtom);
    if (!expirationDates) return;
    if (expirationDates.includes(expirationDate)) {
        set(expirationDateAtom, expirationDate);
    }
    set(initialExpirationDateAtom, undefined);
});

export const vizGeneralEAtom = atom((get) => {
    get(leftPanelResizeEAtom);
    // get(prefetchOptionChainEAtom);
    get(initialExpirationDateEAtom);
    get(tickerNameListUpdaterEAtom);
});

export const initialTickerEAtom = atomEffect((get, set) => {
    const ticker = get.peek(localTickerAtom);
    const initialTicker = 'SPY';
    Router.replace(ClientRoutes.VISUALIZER, { query: { ticker: ticker || initialTicker } });
    if (!ticker) {
        set(localTickerAtom, initialTicker);
    }
});

const tickerNameListQAtom = atomWithQuery((get) => ({
    queryKey: ['ticker-name-list'],
    queryFn: async () => {
        const { data } = await getTickerNameListApi();
        return data;
    }
}));
export const tickerNameListUpdaterEAtom = atomEffect((get, set) => {
    const { tickerNameList } = get(tickerNameListAggAtom);
    if (!tickerNameList || tickerNameList.length == 0) {
        const { data } = get(tickerNameListQAtom);
        if (data) {
            set(tickerNameListAggAtom, filterScreenerRows(data.rows));
        }
    }
});

export const visualizerHoveredAtom = atom(true);
