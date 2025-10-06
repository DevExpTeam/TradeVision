import { ScreenerTickerName, TableSettings } from '@optionswatch/common';
import { ServerEndpoint } from '@optionswatch/common';
import { UnusualTradeCol, UnusualTradeFilterCol, UnusualTradeRecord } from '@optionswatch/common';
import { makeTableApiQuery, parseStringToType } from '@optionswatch/utils';
import { callApi, getEndpointUrl } from '@optionswatch/utils';
import { keepPreviousData } from '@tanstack/query-core';
import { atom } from 'jotai';
import { atomWithInfiniteQuery } from 'jotai-tanstack-query';
import { atomWithStorage } from 'jotai/utils';
import { tickerNameListAggAtom } from '../screener';
import { authSessionTokenAtom, authSubscribedAtom } from '../global';

// IMPORTANT NOTE:
// We will use version for the settings to keep user settings in local storage updated
// (in case if we change format of the settings we will reset user setting to default state with updated 'version' value to avoid bugs)
// So everytime you change something in the settings please increase 'smartSettingVersion' by 1
export const smartSettingVersion = 1;

export const defaultFilterState = {
    limit: 30,
    offset: 0,
    sort: [],
    filterControls: [],
    version: smartSettingVersion
};

const _unusualSettingsAtom = atomWithStorage<TableSettings<UnusualTradeCol, UnusualTradeCol>>(
    'unusual-trades-settings',
    defaultFilterState
);

export const unusualSettingsAtom = atom(
    (get) => get(_unusualSettingsAtom),
    (_, set, args: TableSettings<UnusualTradeCol, UnusualTradeCol>, reset?: boolean) => {
        set(
            _unusualSettingsAtom,
            reset
                ? defaultFilterState
                : (prev) => {
                      return {
                          filterControls: args.filterControls ?? [],
                          sort: args.sort || [],
                          limit: prev.limit,
                          uiFilters: args.uiFilters,
                          globalFilter: args.globalFilter,
                          excludeEarnings: args.excludeEarnings,
                          excludeEtf: args.excludeEtf,
                          selectedTab: args.selectedTab,
                          version: smartSettingVersion
                      };
                  }
        );
    }
);

export const unusualDataQAtom = atomWithInfiniteQuery((get) => {
    const paginationSettings = get(unusualSettingsAtom);
    const isSubscribed = get(authSubscribedAtom);
    const apiQuery = makeTableApiQuery(paginationSettings);
    const authSessionToken = get(authSessionTokenAtom);

    const { tickerNameList } = get(tickerNameListAggAtom);

    const url = getEndpointUrl({
        endpoint: ServerEndpoint.FETCH_UNUSUAL_TRADES,
        query: apiQuery
    });

    return {
        queryKey: ['unusual-trades', url],
        queryFn: async ({ pageParam }) => {
            const payload = await callApi<{ data: Array<UnusualTradeRecord>; total: number }>({
                // temp last_trading_date
                url: `${url}${(pageParam as number) > 0 ? `&offset=${pageParam}` : ''}${
                    process.env.NEXT_PUBLIC_UNUSUAL_TRADES_LAST_TRADING_DATE
                        ? `&last_trading_date=${process.env.NEXT_PUBLIC_UNUSUAL_TRADES_LAST_TRADING_DATE}`
                        : ''
                }`,
                requireAuth: true,
                bearerToken: authSessionToken
            });

            const mappedData: Array<UnusualTradeRecord & { trade: string; name: ScreenerTickerName['name'] }> = [];

            payload.data?.data.forEach((row) => {
                const ticker = tickerNameList?.find(({ id }) => id === row.ticker);
                if (ticker?.name) {
                    const isBuy = row.is_buy ? 'Buy' : 'Sell';
                    const isPut = row.is_put ? 'Put' : 'Call';
                    const trade = `${isBuy} ${parseStringToType(row.strike.toString())} ${isPut}`;
                    mappedData.push({ ...row, trade, name: ticker.name });
                }
            });

            return ({ ...payload.data, data: mappedData } || []) as any;
        },
        getNextPageParam: (_lastPage, _allPages, lastPageParam) => Number(lastPageParam) + 30,
        initialPageParam: 0,
        placeholderData: keepPreviousData,
        enabled: isSubscribed && (tickerNameList?.length ?? 0) > 0
    };
});
