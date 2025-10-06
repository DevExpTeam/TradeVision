import { authSessionTokenAtom } from '../../../global';
import axios from '../../../../axios';
import { DrawingJSON } from '@optionswatch/common';
import { ServerEndpoint } from '@optionswatch/common';
import { callApi, getEndpointUrl } from '@optionswatch/utils';
import { atomWithMutation, atomWithQuery, queryClientAtom } from 'jotai-tanstack-query';
import { atom } from 'jotai';
import { screenerRowAtom } from '../../shared/';
import { atomEffect } from 'jotai-effect';

export const getCurrentDrawingListQAtom = atomWithQuery<DrawingJSON[] | undefined>((get) => {
    const ticker = get(screenerRowAtom)?.id;
    return {
        queryKey: ['get-drawing-list', ticker],
        queryFn: async () => {
            if (!ticker) return;
            const authSessionToken = get(authSessionTokenAtom);
            const url = getEndpointUrl({
                endpoint: ServerEndpoint.GET_DRAWING_LIST,
                query: {
                    ticker_symbol: ticker
                }
            });
            const { data } = await callApi<DrawingJSON[]>({
                url: url,
                requireAuth: true,
                bearerToken: authSessionToken
            });
            // const { data } = await axios<DrawingJSON[]>({
            //     method: "get",
            //     url: url,
            //     headers: { Authorization: `Bearer ${authSessionToken}` }
            // });
            return data;
        },
        enabled: !!ticker && !!get(authSessionTokenAtom)
    };
});

export const updateCurrentDrawingListMAtom = atomWithMutation((get) => {
    const ticker = get(screenerRowAtom)?.id;
    return {
        mutationKey: ['update-drawing-list', ticker],
        mutationFn: async (drawingList: DrawingJSON[]) => {
            const authSessionToken = get(authSessionTokenAtom);
            await axios({
                method: 'post',
                url: getEndpointUrl({ endpoint: ServerEndpoint.UPDATE_DRAWING_LIST }),
                data: { ticker: ticker, list: drawingList },
                headers: { Authorization: `Bearer ${authSessionToken}` }
            });
            const client = get(queryClientAtom);
            void client.setQueryData(['get-drawing-list', ticker], drawingList);
        },
        retry: 3,
        enabled: !!get(authSessionTokenAtom) && !!ticker
        // onSuccess: () => {
        //     const client = get(queryClientAtom);
        //     void client.setQueryData(['get-drawing-list', ticker], drawingList);
        //     // void client.invalidateQueries({ queryKey: ['get-drawing-list', ticker] });
        // }
    };
});

// invalidates the previous query when new tickers are searched for
const prevTickerAtom = atom<String | undefined>(undefined);
export const queryInvalidatorEAtom = atomEffect((get, set) => {
    // const ticker = get(screenerRowAtom)?.id;
    // const prevTicker = get(prevTickerAtom);
    // if (!ticker) return;
    // const client = get(queryClientAtom);
    // client.invalidateQueries({ queryKey: ['get-drawing-list', prevTicker] });
    // set(prevTickerAtom, ticker);
});

// export const deleteCurrentDrawingListMAtom = atomWithMutation((get) => {
//     const ticker = get(screenerRowAtom)?.id;
//     return {
//         mutationKey: ['delete-drawing-list', ticker],
//         mutationFn: async () => {
//             const authSessionToken = get(authSessionTokenAtom);
//             const url = getEndpointUrl({
//                 endpoint: ServerEndpoint.DELETE_DRAWING_LIST,
//                 query: {
//                     ticker_symbol: ticker,
//                 }
//             });
//             await axios({
//                 method: "post",
//                 url: url,
//                 headers: { Authorization: `Bearer ${authSessionToken}` }
//             });
//         },
//         retry: 3,
//         enabled: !!get(authSessionTokenAtom) && !!get(screenerRowAtom)?.id,
//         onSuccess: () => {
//             const client = get(queryClientAtom);
//             void client.invalidateQueries({ queryKey: ['get-drawing-list', ticker] });
//         }
//     };
// });
