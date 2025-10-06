import axios from 'axios';
import { atom } from 'jotai';
import { atomWithInfiniteQuery, atomWithMutation, atomWithQuery, queryClientAtom } from 'jotai-tanstack-query';

import { brokerOptions } from '@optionswatch/client/components/pages/trades/config';
import {
    Broker,
    Execution,
    ServerEndpoint,
    StockChartResponse,
    TableSettings,
    Trade,
    TradeCol,
    TradeColEnum,
    TradeDataInfo,
    TradeWithStats
} from '@optionswatch/common';
import { callApi, getEndpointUrl, isOptionTrade, makeTableApiQuery } from '@optionswatch/utils';
import { keepPreviousData } from '@tanstack/query-core';
import { atomWithStorage } from 'jotai/utils';
import { LineData, Time } from 'lightweight-charts';
import _ from 'lodash';
import { authAtom, authSessionTokenAtom, authSubscribedAtom } from '../global';
import { getLastPriceData } from '../visualizer';

export const assetFilterAtom = atom('stocks');
export const timeRangeFilterAtom = atom('all');
export const selectedBrokerTabAtom = atom(brokerOptions[0]);
export const importModalOpenedAtom = atom(false);
export const createWatchlistAfterImportAtom = atom(false);

export const tradeDetailStockInfoAtom = atom<{
    ticker: string;
    interval: string;
    intervalS: number;
    fromDate: string;
    toDate: string;
} | null>(null);

export const tradeDetailStockIdAtom = atom<string | null>(null);

export const cumulativeTradeDataAtom = atom<LineData[]>((get) => {
    const data = get(dailyTradeProfitQAtom);
    if (!data) return [];

    let sum = 0;
    // prevRow checks incase we need to combine stock + option PNL

    const cumulativeData: LineData[] = [];
    for (const row of data) {
        sum += row.value;
        cumulativeData.push({ time: row.time as Time, value: sum });
    }
    return cumulativeData;
});

// IMPORTANT NOTE:
// We will use version for the settings to keep user settings in local storage updated
// (in case if we change format of the settings we will reset user setting to default state with updated 'version' value to avoid bugs)
// So everytime you change something in the settings please increase 'tradesSettingVersion' by 1
export const tradesSettingVersion = 1;
const queryLimit = 30;

const defaultFilterState = {
    limit: queryLimit,
    offset: 0,
    sort: [],
    filterControls: [],
    version: tradesSettingVersion
};

const _tradesSettingsAtom = atomWithStorage<TableSettings<TradeCol, TradeCol>>('trades-settings', defaultFilterState);

export const tradesGlobalFilterAtom = atom<Array<TradeColEnum.ID> | undefined>(undefined);

export const tradesSettingsAtom = atom(
    (get) => get(_tradesSettingsAtom),
    (_, set, args: TableSettings<TradeCol, TradeCol>, reset?: boolean) => {
        set(
            _tradesSettingsAtom,
            reset
                ? defaultFilterState
                : (prev) => {
                      return {
                          filterControls: args.filterControls ?? [],
                          sort: args.sort || [],
                          limit: prev.limit,
                          uiFilters: args.uiFilters,
                          globalFilter: args.globalFilter,
                          version: tradesSettingVersion
                      };
                  }
        );
    }
);

function timestampFromTimeRange(filterValue: string) {
    if (filterValue == 'all') return 0;
    switch (filterValue[1]) {
        case 'm': {
            const time = new Date();
            time.setMonth(time.getMonth() - parseInt(filterValue[0]));
            return Math.round(time.getTime() / 1000);
        }
        case 'y': {
            const time = new Date();
            time.setFullYear(time.getFullYear() - parseInt(filterValue[0]));
            return Math.round(time.getTime() / 1000);
        }
    }
}

export const tradeDetailStockDataQAtom = atomWithQuery((get) => {
    const tradeInfo = get(tradeDetailStockInfoAtom)!;
    const authSessionToken = get(authSessionTokenAtom);

    return {
        queryKey: [
            'trade-detail-stock-data',
            tradeInfo?.ticker,
            tradeInfo?.interval,
            tradeInfo?.fromDate,
            tradeInfo?.toDate
        ],
        queryFn: async () => {
            if (tradeInfo === null) return null;
            const { ticker, interval, fromDate, toDate } = tradeInfo;
            const url = getEndpointUrl({
                endpoint: ServerEndpoint.FETCH_STOCKS_CHART_DATA,
                query: { ticker, interval, fromDate, toDate, saveInPopularTickers: false, limit: 10000 }
            });

            const { data } = await callApi<StockChartResponse>({
                url,
                requireAuth: true,
                bearerToken: authSessionToken,
                numRetries: 3
            });
            return data;
        },
        enabled: !!authSessionToken && get(authSubscribedAtom) && !!get(tradeDetailStockInfoAtom)
    };
});

export const singularTradeQAtom = atomWithQuery((get) => {
    const tradeId = get(tradeDetailStockIdAtom);
    const authSessionToken = get(authSessionTokenAtom);

    return {
        queryKey: ['singular-trade', tradeId],
        queryFn: async () => {
            const url = getEndpointUrl({
                endpoint: ServerEndpoint.GET_SINGULAR_TRADE,
                query: { id: tradeId }
            });

            const { data } = await callApi<Trade>({
                url,
                requireAuth: true,
                bearerToken: authSessionToken
            });
            if (!data) return null;
            return {
                ...data,
                executions: data.executions.toSorted((a, b) => a.ts - b.ts),
                volume: data.executions.reduce(
                    (acc, curr) =>
                        Math.sign(curr.quantity) == Math.sign(data.executions[0].quantity) ? acc + curr.quantity : acc,
                    0
                )
            } as TradeWithStats;
        },
        enabled: !!authSessionToken && get(authSubscribedAtom) && !!tradeId
    };
});

const _dailyTradeProfitQAtom = atomWithQuery((get) => {
    const timeRange = get(timeRangeFilterAtom);
    const assetFilter = get(assetFilterAtom);
    const query = createQuery({
        from: timestampFromTimeRange(timeRange),
        asset: assetFilter
    });
    const authSessionToken = get(authSessionTokenAtom);

    return {
        queryKey: ['daily-trade-profit', timeRange, assetFilter],
        queryFn: async () => {
            const payload = await callApi<{ ts: number; pnl: number; costBasis: number }[]>({
                url: getEndpointUrl({ endpoint: ServerEndpoint.GET_DAILY_PNL }) + `?${query}`,
                requireAuth: true,
                bearerToken: authSessionToken
            });
            return payload.data?.map((row) => ({
                time: row.ts,
                value: row.pnl,
                costBasis: row.costBasis
            }));
        },
        enabled: !!authSessionToken && get(authSubscribedAtom)
    };
});

export const costBasisQAtom = atom((get) => {
    const { data } = get(_dailyTradeProfitQAtom);
    if (!data) return undefined;
    return Math.abs(data.reduce((curr, row) => curr + row.costBasis, 0));
});

export const dailyTradeProfitQAtom = atom((get) => {
    const { data } = get(_dailyTradeProfitQAtom);
    const filter = get(assetFilterAtom);
    if (!data) return undefined;

    if (filter == 'all') {
        // combine option + stock datapoints
        let prevRow: LineData | null = null;
        const finalData: LineData[] = [];
        for (const row of data) {
            if (prevRow && prevRow.time == (row.time as Time)) {
                prevRow.value += row.value;
            } else {
                prevRow = { time: row.time as Time, value: row.value };
                finalData.push(prevRow);
            }
        }
        return finalData;
    }
    return data;
});

export const allOpenTradesQAtom = atomWithQuery((get) => {
    const timeRange = get(timeRangeFilterAtom);
    const filterQuery = createQuery({
        asset: null, // get both stocks and options, then filter
        from: timestampFromTimeRange(timeRange)
    });
    const authSessionToken = get(authSessionTokenAtom);

    return {
        queryKey: ['open-trades', timeRange],
        queryFn: async () => {
            const payload = await callApi<Trade[]>({
                url: getEndpointUrl({ endpoint: ServerEndpoint.GET_OPEN_TRADES }) + `?${filterQuery}`,
                requireAuth: true,
                bearerToken: authSessionToken
            });
            return payload.data;
        },
        enabled: !!authSessionToken && get(authSubscribedAtom),
        placeholderData: []
    };
});

export const openTradesQAtom = atom((get) => {
    const query = get(allOpenTradesQAtom);
    const filter = get(assetFilterAtom);
    if (!query.data) return query;
    return {
        ...query,
        data: query.data.filter((t) => (isOptionTrade(t) ? filter == 'options' : filter == 'stocks'))
    };
});

export const tradeStatisticsQAtom = atomWithQuery((get) => {
    const timeRange = get(timeRangeFilterAtom);
    const assetType = get(assetFilterAtom);
    const filterQuery = createQuery({
        asset: assetType,
        from: timestampFromTimeRange(timeRange)
    });
    const authSessionToken = get(authSessionTokenAtom);

    return {
        queryKey: ['trade-statistics', assetType, timeRange],
        queryFn: async () => {
            const payload = await callApi<TradeDataInfo | null>({
                url: getEndpointUrl({ endpoint: ServerEndpoint.GET_TRADE_STATS }) + `?${filterQuery}`,
                requireAuth: true,
                bearerToken: authSessionToken
            });
            return payload.data || null;
        },
        enabled: !!authSessionToken && get(authSubscribedAtom),
        placeholderData: null
    };
});

function createQuery(dict: { [key: string]: any }) {
    return Object.entries(dict)
        .map(([key, val]) => `${key}=${val}`)
        .join('&');
}

export const openTradesFilterAtom = atom(false);

export const tradesQAtom = atomWithInfiniteQuery((get) => {
    const authSessionToken = get(authSessionTokenAtom);

    const isSubscribed = get(authSubscribedAtom);
    const paginationSettings = get(tradesSettingsAtom);
    const apiQuery = makeTableApiQuery(paginationSettings);
    const url = getEndpointUrl({ endpoint: ServerEndpoint.GET_TRADES, query: apiQuery });
    const timeRange = get(timeRangeFilterAtom);
    const assetType = get(assetFilterAtom);
    const isOpen = get(openTradesFilterAtom);
    const filterQuery = createQuery({
        asset: assetType,
        from: timestampFromTimeRange(timeRange),
        isOpen
    });

    return {
        queryKey: ['get-trades', url, timeRange, assetType, isOpen],
        queryFn: async ({ pageParam }) => {
            const payload = await callApi<{ data: Trade[]; total: number }>({
                url: `${url}${(pageParam as number) > 0 ? `&offset=${pageParam}` : ''}&${filterQuery}`,
                requireAuth: true,
                bearerToken: authSessionToken
            });
            return ({ ...payload.data, data: payload.data?.data } || []) as any;
        },
        enabled: !!authSessionToken && isSubscribed,
        getNextPageParam: (_lastPage, _allPages, lastPageParam) => Number(lastPageParam) + 30,
        initialPageParam: 0,
        staleTime: Infinity,
        placeholderData: keepPreviousData
    };
});

export const createTradesBulkMAtom = atomWithMutation((get) => {
    const authSessionToken = get(authSessionTokenAtom);

    return {
        mutationKey: ['create-trades-bulk'],
        mutationFn: async ({
            executions,
            filter,
            broker,
            onSuccess
        }: {
            executions: Execution[];
            filter: 'stocks' | 'options' | null;
            broker: Broker;
            onSuccess: (message: string) => void;
        }) => {
            const axiosParams = {
                method: 'post',
                url: getEndpointUrl({ endpoint: ServerEndpoint.CREATE_TRADES_BULK }),
                headers: { Authorization: `Bearer ${authSessionToken}` }
            };

            const blockSize = 20000;
            let quantityAdded = 0,
                quantityIgnored = 0;
            for (let i = 0; i < executions.length; i += blockSize) {
                const isLastChunk = i + blockSize >= executions.length;

                const { data } = await axios({
                    ...axiosParams,
                    data: { executions: executions.slice(i, i + blockSize), filter, broker }
                });
                if (data) {
                    quantityAdded += data.quantity_added;
                    quantityIgnored += data.quantity_ignored;

                    if (isLastChunk) {
                        onSuccess?.(`Added ${quantityAdded} items`);
                    }
                }
            }

            return { quantityAdded, quantityIgnored };
        },
        // retry: 3,
        enabled: authSessionToken,
        onSuccess: () => {
            const client = get(queryClientAtom);
            void client.invalidateQueries({ queryKey: ['get-trades'], refetchType: 'all' });
            void client.invalidateQueries({ queryKey: ['open-trades'], refetchType: 'all' });
            void client.invalidateQueries({ queryKey: ['daily-trade-profit'], refetchType: 'all' });
            void client.invalidateQueries({ queryKey: ['trade-statistics'], refetchType: 'all' });
            void client.invalidateQueries({ queryKey: ['num-open-trades'], refetchType: 'all' });
        }
    };
});

export const clearAllTradesMAtom = atomWithMutation<any, { asset: string }>((get) => {
    const authSessionToken = get(authSessionTokenAtom);

    return {
        mutationKey: ['clear-all-trades'],
        mutationFn: async ({ asset }) => {
            const { data } = await axios({
                method: 'post',
                url: getEndpointUrl({ endpoint: ServerEndpoint.CLEAR_ALL_TRADES }) + `?asset=${asset}`,
                headers: { Authorization: `Bearer ${authSessionToken}` }
            });
            return data;
        },
        retry: 3,
        enabled: authSessionToken,
        onSuccess: () => {
            const client = get(queryClientAtom);
            void client.invalidateQueries({ queryKey: ['get-trades'], refetchType: 'all' });
            void client.invalidateQueries({ queryKey: ['open-trades'], refetchType: 'all' });
            void client.invalidateQueries({ queryKey: ['daily-trade-profit'], refetchType: 'all' });
            void client.invalidateQueries({ queryKey: ['trade-statistics'], refetchType: 'all' });
            void client.invalidateQueries({ queryKey: ['num-open-trades'], refetchType: 'all' });
        }
    };
});

export const deleteExecutionMAtom = atomWithMutation((get) => {
    const authSessionToken = get(authSessionTokenAtom);

    return {
        mutationKey: ['delete-execution'],
        mutationFn: async ({ executionId, onSuccess }: { executionId: string; onSuccess?: () => void }) => {
            const { data, status } = await axios.delete(
                `${getEndpointUrl({ endpoint: ServerEndpoint.DELETE_EXECUTION })}/${executionId}`,
                {
                    headers: { Authorization: `Bearer ${authSessionToken}` }
                }
            );
            if (status == 200) {
                onSuccess?.();
            }
            return data;
        },
        retry: 3,
        enabled: authSessionToken,
        onSuccess: () => {
            const client = get(queryClientAtom);
            const tradeId = get(tradeDetailStockIdAtom);
            void client.invalidateQueries({ queryKey: ['get-trades'], refetchType: 'all' });
            void client.invalidateQueries({ queryKey: ['open-trades'], refetchType: 'all' });
            void client.invalidateQueries({ queryKey: ['daily-trade-profit'], refetchType: 'all' });
            void client.invalidateQueries({ queryKey: ['trade-statistics'], refetchType: 'all' });
            void client.invalidateQueries({ queryKey: ['num-open-trades'], refetchType: 'all' });
            tradeId && void client.invalidateQueries({ queryKey: ['singular-trade', tradeId], refetchType: 'all' });
        }
    };
});

interface SingleOptionsQuery {
    ticker: string;
    expirationDate: string;
    callOrPut: 'put' | 'call';
    strike: number;
}
const monthMap: { [key: string]: string } = {
    JAN: '01',
    FEB: '02',
    MAR: '03',
    APR: '04',
    MAY: '05',
    JUN: '06',
    JUL: '07',
    AUG: '08',
    SEP: '09',
    OCT: '10',
    NOV: '11',
    DEC: '12'
};
function optionSymbolToSingle(optionSymbol: string): SingleOptionsQuery {
    const [ticker, expiration, strike, clp] = optionSymbol.split(' ');

    // Extract the day, month, and year parts from the input string
    const day = expiration.substring(0, 2);
    const monthAbbr = expiration.substring(2, 5).toUpperCase();
    const year = '20' + expiration.substring(5, 7);

    // Convert the month abbreviation to its numeric value
    const month = monthMap[monthAbbr];

    // Construct the new date string in the desired format
    const formattedExpiration = `${year}-${month}-${day}`;

    return {
        ticker,
        expirationDate: formattedExpiration,
        callOrPut: clp == 'C' ? 'call' : 'put',
        strike: parseFloat(strike)
    };
}
function optionSingleToSymbol(contract: string) {
    const [ticker, exp, strike, clp] = contract.split(' ');

    const year = exp.slice(2, 4);
    const day = exp.slice(-2);
    const month = Object.entries(monthMap).find(([, val]) => val == exp.slice(5, 7));
    if (!month) return '';
    return `${ticker} ${day + month[0] + year} ${strike} ${clp}`;
}

function getOptionTradeSymbols(trades: Trade[] | undefined) {
    if (!trades) return null;
    const symbols: SingleOptionsQuery[] = [];
    for (const trade of trades) {
        if (!isOptionTrade(trade)) continue;

        for (const execution of trade.executions) {
            if (!execution.optionSymbol) continue;
            const singleOption = optionSymbolToSingle(execution.optionSymbol);
            if (symbols.some((other) => _.isEqual(other, singleOption))) continue;
            symbols.push(singleOption);
        }
    }
    return symbols;
}

export const tradeDetailLastPricesAtom = atom((get) => {
    const { data: stockPrices, isLoading: isStocksLoading } = get(tradeDetailLastStockPriceQAtom);
    const { data: optionPrices, isLoading: isOptionsLoading } = get(tradeDetailLastOptionPriceQAtom);
    return {
        isLoading: isStocksLoading || isOptionsLoading,
        data: {
            ...stockPrices,
            ...optionPrices
        }
    };
});

const tradeDetailLastStockPriceQAtom = atomWithQuery((get) => {
    const { data } = get(allOpenTradesQAtom);
    const authSessionToken = get(authSessionTokenAtom);

    const symbolSet: Set<string> = new Set();
    for (const row of data!) {
        for (const exec of row.executions) {
            // only get stock executions
            if (exec.optionSymbol) continue;
            symbolSet.add(exec.symbol);
        }
    }
    const symbols = Array.from(symbolSet);
    return {
        queryKey: ['trade-detail-last-stock-price', symbols],
        queryFn: () => getLastPriceData(symbols),
        refetchInterval: 30 * 1000,
        refetchOnMount: false,
        enabled:
            !!get(openTradesQAtom).data &&
            !!authSessionToken &&
            get(authSubscribedAtom) &&
            !!symbols &&
            symbols.length > 0
    };
});

const tradeDetailLastOptionPriceQAtom = atomWithQuery((get) => {
    const { data } = get(allOpenTradesQAtom);
    const symbols = getOptionTradeSymbols(data);
    const authSessionToken = get(authSessionTokenAtom);
    const userId = get(authAtom)?.session?.user?.id;

    return {
        queryKey: ['trade-detail-last-options-price', symbols],
        queryFn: async () => {
            const payload = await callApi<{ symbol: string; lastPrice: number }[] | undefined>({
                url:
                    getEndpointUrl({
                        endpoint: ServerEndpoint.FETCH_LATEST_OPTIONS_PRICES
                    }) +
                    '?contracts=' +
                    JSON.stringify(Array.from(symbols!)),
                requireAuth: true,
                bearerToken: authSessionToken
            });
            if (!payload.data) return null;

            const finalResult: { [key: string]: { lastPrice: number } } = {};
            for (const row of payload.data) {
                finalResult[optionSingleToSymbol(row.symbol)] = { lastPrice: row.lastPrice };
            }
            return finalResult;
        },
        refetchInterval: 30 * 1000,
        refetchOnMount: false,
        enabled: !!authSessionToken && get(authSubscribedAtom) && !!symbols && symbols.length > 0
    };
});

export const numberOfTradesQAtom = atomWithQuery((get) => {
    const authSessionToken = get(authSessionTokenAtom);

    return {
        queryKey: ['num-open-trades'],
        queryFn: async () => {
            const payload = await callApi<{ stocks: number; options: number }>({
                url: getEndpointUrl({ endpoint: ServerEndpoint.GET_NUMBER_OF_TRADES }),
                requireAuth: true,
                bearerToken: authSessionToken
            });
            return payload.data;
        },
        enabled: !!authSessionToken && get(authSubscribedAtom)
    };
});

export const groupTradesIntoCustomStrategyMAtom = atomWithMutation<any, { executionIds: string[] }>((get) => {
    const authSessionToken = get(authSessionTokenAtom);

    return {
        mutationKey: ['group-trades-into-custom-strategy'],
        mutationFn: async ({ executionIds }) => {
            await axios({
                method: 'post',
                url: getEndpointUrl({ endpoint: ServerEndpoint.GROUP_EXECUTIONS_INTO_CUSTOM_STRATEGY }),
                data: { executionIds },
                headers: { Authorization: `Bearer ${authSessionToken}` }
            });
        },
        onSuccess: () => {
            const client = get(queryClientAtom);
            void client.invalidateQueries({ queryKey: ['singular-trade'], refetchType: 'all' });
        }
    };
});

export const ungroupTradesFromCustomStrategyMAtom = atomWithMutation<any, { executionIds: string[] }>((get) => {
    const authSessionToken = get(authSessionTokenAtom);
    return {
        mutationKey: ['ungroup-trades-into-custom-strategy'],
        mutationFn: async ({ executionIds }) => {
            await axios({
                method: 'post',
                url: getEndpointUrl({ endpoint: ServerEndpoint.UNGROUP_EXECUTIONS_FROM_CUSTOM_STRATEGY }),
                data: { executionIds },
                headers: { Authorization: `Bearer ${authSessionToken}` }
            });
        },
        onSuccess: () => {
            const client = get(queryClientAtom);
            void client.invalidateQueries({ queryKey: ['singular-trade'], refetchType: 'all' });
        }
    };
});

export const moveExecutionsToCloseMAtom = atomWithMutation<any, { executionIds: string[] }>((get) => {
    const authSessionToken = get(authSessionTokenAtom);
    return {
        mutationKey: ['move-executions-to-close'],
        mutationFn: async ({ executionIds }) => {
            await axios({
                method: 'post',
                url: getEndpointUrl({ endpoint: ServerEndpoint.MOVE_EXECUTIONS_TO_CLOSE }),
                data: { executionIds },
                headers: { Authorization: `Bearer ${authSessionToken}` }
            });
        },
        onSuccess: () => {
            const client = get(queryClientAtom);
            void client.invalidateQueries({ queryKey: ['singular-trade'], refetchType: 'all' });
        }
    };
});
