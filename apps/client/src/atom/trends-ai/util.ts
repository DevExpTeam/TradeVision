import {
    ScreenerCol,
    ScreenerRecord,
    ServerEndpoint,
    SortDir,
    TrendsAiVersion,
    TrendsAlertTypeA0
} from '@optionswatch/common';
import { callApi, getEndpointUrl, makeTableApiQuery } from '@optionswatch/utils';

export const getStocksDataByTrendAlertType = async (pageParam, trendAlertType) => {
    const bearerToken = process.env.NEXT_PUBLIC_SECRET_INTEGRATION_KEY;

    const commonPaginationSettings = {
        filterControls: [],
        limit: 20,
        version: 2,
        sort: [{ field: ScreenerCol.MARKET_CAP, direction: SortDir.DESC }],
        trendAlertType
    };

    const isBreakout = trendAlertType === TrendsAlertTypeA0.BREAKOUT;

    const url = isBreakout
        ? getEndpointUrl({
              endpoint: ServerEndpoint.GET_BREAKOUT_SCREENER_DATA
          })
        : getEndpointUrl({
              endpoint: ServerEndpoint.FETCH_SCREENER_DATA_AUTH,
              query: makeTableApiQuery(commonPaginationSettings)
          });

    try {
        const payload = await callApi<{ rows: Array<ScreenerRecord>; totalCount: number }>({
            url: `${url}${isBreakout ? `&trends_ai_perf_filter=t&trends_ai_chart=true` : ''}${
                (pageParam as number) > 0 ? `&offset=${pageParam}` : ''
            }&trends_ai_version=${TrendsAiVersion.A0}`,
            requireAuth: true,
            bearerToken
        });
        return { pages: [{ ...payload.data, data: payload.data?.rows || [] }], pageParams: [0] };
    } catch (err) {
        console.log('ERR: ', err);
        return null;
    }
};
