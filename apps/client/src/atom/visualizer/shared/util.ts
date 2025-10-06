import { _res } from '@optionswatch/client/atom/util';
import {
    HomepageStockData,
    OptionsChainDataResponse,
    OptionsExpirationDateResponse,
    OptionsStrikesResponse,
    ServerEndpoint,
    StockChartRecord,
    StockChartResponse,
    TrendsAiVersion,
    TrendsAllPredictionsResponse
} from '@optionswatch/common';
import { callApi, convertEpochToDateString, getEndpointUrl, getIsAfterTradingHours } from '@optionswatch/utils';
import { EXPIRATION_DATE_QKEY, LAST_PRICE_QKEY, OPTIONS_CHAIN_QKEY, STATIC_LAST_PRICE_QKEY } from './constant';
import { VisualizerViewType } from './chart';
import moment from 'moment';

const interestRateApiCall = async (): Promise<number | undefined> => {
    const url = getEndpointUrl({ endpoint: ServerEndpoint.FETCH_INTEREST_RATE });
    const { data } = await callApi<{ interestRate: number }>({ url, requireAuth: false });
    return data?.interestRate;
};

const expirationDatesApiCall = async (args: {
    ticker: string;
    authSessionToken?: string;
    userId?: string;
}): Promise<Array<string> | undefined> => {
    const { ticker, authSessionToken, userId } = args;
    const url = getEndpointUrl({
        endpoint: ServerEndpoint.FETCH_OPTIONS_EXPIRATION_DATE,
        query: { ticker },
        isDataApi: false
    });
    const { data } = await callApi<OptionsExpirationDateResponse>({
        url,
        requireAuth: true,
        bearerToken: authSessionToken
    });
    if (data) {
        const todayNyc = convertEpochToDateString({ slashOrDash: 'dash' });
        const isAfterTrading = getIsAfterTradingHours();
        const filteredExpirationDates = data.expirationDates
            .filter((date) => {
                if (date > todayNyc) return true;
                if (date < todayNyc) return false;
                // if aftertrading we want to exclude today's expiration date (hence false)
                return !isAfterTrading;
            })
            .sort();
        return filteredExpirationDates;
    }
};

const lastPriceRecordApiCall = async (args: {
    tickers: Array<string>;
    delayed: boolean;
}): Promise<Array<HomepageStockData> | undefined> => {
    const { tickers, delayed } = args;
    const tickerCsv = tickers.join(',');
    const url = getEndpointUrl({
        endpoint: ServerEndpoint.LAST_STOCK_PRICE,
        query: { ticker: tickerCsv, delayed }
    });
    const { data } = await callApi<Array<HomepageStockData>>({
        url,
        requireAuth: false,
        numRetries: 3
    });
    return data;
};

const optionStrikeApiCall = async (args: {
    ticker: string;
    expirationDate: string;
    authSessionToken?: string;
    userId?: string;
}): Promise<Array<number> | undefined> => {
    const { ticker, expirationDate, authSessionToken, userId } = args;
    const url = getEndpointUrl({
        endpoint: ServerEndpoint.FETCH_OPTIONS_STRIKES,
        query: { ticker, expirationDate },
        isDataApi: false
    });
    const { data } = await callApi<OptionsStrikesResponse>({ url, requireAuth: true, bearerToken: authSessionToken });
    return data?.strikes;
};

const optionChainApiCall = async (args: {
    ticker: string;
    expirationDate: string;
    isSubscribed: boolean;
    authSessionToken?: string;
    userId?: string;
}): Promise<OptionsChainDataResponse | undefined> => {
    const { ticker, expirationDate, isSubscribed, authSessionToken, userId } = args;
    const url = getEndpointUrl({
        endpoint: isSubscribed
            ? ServerEndpoint.FETCH_OPTIONS_CHAIN_DATA
            : ServerEndpoint.FETCH_DELAYED_OPTIONS_CHAIN_DATA,
        query: { ticker, expirationDate },
        isDataApi: false
    });
    const { data, error } = await callApi<OptionsChainDataResponse>({
        url,
        requireAuth: true,
        bearerToken: authSessionToken,
        numRetries: 0
    });
    if (error === 'DX_TIMEOUT') {
        const url = getEndpointUrl({
            endpoint: isSubscribed
                ? ServerEndpoint.FETCH_OPTIONS_CHAIN_DATA
                : ServerEndpoint.FETCH_DELAYED_OPTIONS_CHAIN_DATA,
            query: { ticker, expirationDate },
            isDataApi: false
        });
        const { data } = await callApi<OptionsChainDataResponse>({
            url,
            requireAuth: true,
            bearerToken: authSessionToken,
            numRetries: 0
        });

        return data;
    }
    return data;
};

export const getInterestRateQuery = () => {
    const qk = ['interest-rate'];
    return {
        queryKey: qk,
        queryFn: async () => {
            const result = await interestRateApiCall();
            return _res(qk, result);
        }
    };
};

export const getExpirationDatesQuery = (args: {
    ticker?: string;
    authSessionToken?: string;
    hasOptions?: boolean;
    viewType: VisualizerViewType;
    userId?: string;
}) => {
    const { ticker, authSessionToken, hasOptions, viewType, userId } = args;
    const qk = [EXPIRATION_DATE_QKEY, ticker];

    return {
        queryKey: qk,
        queryFn: async () => {
            if (!ticker) {
                return _res<undefined>(qk);
            }
            const result = await expirationDatesApiCall({ ticker, authSessionToken, userId });
            return _res(qk, result);
        },
        enabled: !!hasOptions && !!ticker && viewType === 'options'
    };
};

export const getLastPriceQuery = (args: { isStatic: boolean; ticker?: string; defaultValue?: number }) => {
    const { isStatic, ticker, defaultValue } = args;
    const queryKey = isStatic ? STATIC_LAST_PRICE_QKEY : LAST_PRICE_QKEY;
    const qk = [queryKey, ticker];
    return {
        queryKey: qk,
        queryFn: async () => {
            if (!ticker) return _res(qk, defaultValue);
            const result = await lastPriceRecordApiCall({ tickers: [ticker], delayed: isStatic });
            if (!result || result.length === 0) return _res(qk, defaultValue);
            return _res(qk, result[0]?.lastPrice ?? defaultValue);
        },
        enabled: !!ticker
    };
};

export const getHomepagePricesPredictionQuery = (selectedSymbol: string) => {
    return {
        queryKey: ['homepage-price-prediction', selectedSymbol],
        queryFn: async () => {
            // get chart prices
            const chartPricesUrl = getEndpointUrl({
                endpoint: ServerEndpoint.FETCH_STOCKS_CHART_FREE_DATA,
                query: { ticker: selectedSymbol, interval: 1 }
            });
            const { data: chartPricesData } = await callApi<StockChartResponse>({
                url: chartPricesUrl,
                requireAuth: false,
                numRetries: 3
            });

            // get predictions data
            const predictionsUrl = getEndpointUrl({
                endpoint: ServerEndpoint.TRENDS_PREDICTION_TIME_SERIES,
                query: { ticker: selectedSymbol, trends_ai_version: TrendsAiVersion.A0 }
            });

            const { data: predictionsData } = await callApi<TrendsAllPredictionsResponse>({
                url: predictionsUrl,
                requireAuth: false,
                numRetries: 3
            });

            return predictionsData?.data && chartPricesData?.data
                ? {
                      predictionData: predictionsData.data,
                      priceData: chartPricesData.data,
                      metadata: predictionsData.metadata
                  }
                : {};
        }
    };
};

export const getOptionChainQueryArray = (args: {
    ticker?: string;
    expirationDateArray: Array<string | undefined>;
    isSubscribed: boolean;
    authSessionToken?: string;
    viewType: VisualizerViewType;
    userId?: string;
}) => {
    const { ticker, expirationDateArray, isSubscribed, authSessionToken, viewType, userId } = args;
    return expirationDateArray.map((expirationDate) => {
        const qk = [OPTIONS_CHAIN_QKEY, ticker, expirationDate];
        return {
            queryKey: qk,
            queryFn: async () => {
                if (!ticker || !expirationDate) {
                    return _res<undefined>(qk);
                }
                const result = await optionChainApiCall({
                    ticker,
                    expirationDate,
                    isSubscribed,
                    authSessionToken,
                    userId
                });
                return _res(qk, result);
            },
            enabled: !!ticker && !!expirationDate && viewType === VisualizerViewType.OPTIONS
        };
    });
};

export const getLastPriceData = async (tickers: Array<string>) => {
    const result = await lastPriceRecordApiCall({ tickers, delayed: false });

    if (!Array.isArray(result)) {
        console.error('Expected an array, but received:', result);
        return {};
    }
    return (
        result?.reduce((acc, stockData) => {
            const symbol = stockData?.symbol;
            if (!symbol) return acc;
            acc[symbol] = stockData;
            return acc;
        }, {} as Record<string, HomepageStockData>) ?? {}
    );
};

export const getLastPriceRecordMapQuery = (args: { tickers: Array<string> }) => {
    const { tickers } = args;
    const queryKey = ['last-price-records', tickers.join(',')];
    return {
        queryKey,
        queryFn: async () => getLastPriceData(tickers),
        enabled: !!tickers
    };
};

export const getPricePredictionData = async (args: {
    ticker: string;
    authSessionToken?: string;
    fromDate?: string;
    saveInPopularTickers?: string;
}) => {
    const { ticker, authSessionToken, fromDate, saveInPopularTickers } = args;
    // get cached price data
    const priceDataUrl = getEndpointUrl({
        endpoint: ServerEndpoint[authSessionToken ? 'FETCH_STOCKS_CHART_DATA' : 'FETCH_STOCKS_CHART_FREE_DATA'],
        query: { ticker, fromDate, saveInPopularTickers }
    });

    const priceDataRequest = callApi<StockChartResponse>({
        url: priceDataUrl,
        requireAuth: !!authSessionToken,
        bearerToken: authSessionToken,
        numRetries: 3
    });

    // get last day price data
    const lastDayPriceDataUrl = getEndpointUrl({
        endpoint: ServerEndpoint.FETCH_STOCKS_CHART_LAST_DAY_DATA,
        query: { ticker }
    });

    const lastDayPriceDataRequest = callApi<{ data: StockChartRecord }>({
        url: lastDayPriceDataUrl,
        requireAuth: !!authSessionToken,
        bearerToken: authSessionToken,
        numRetries: 3
    });

    // get predictions data
    const predictionsUrl = getEndpointUrl({
        endpoint: ServerEndpoint.TRENDS_PREDICTION_TIME_SERIES,
        query: { ticker, trends_ai_version: TrendsAiVersion.A0, fromDate }
    });

    const predictionDataRequest = callApi<TrendsAllPredictionsResponse>({
        url: predictionsUrl,
        requireAuth: !!authSessionToken,
        bearerToken: authSessionToken,
        numRetries: 3
    });

    const [{ data: priceData }, { data: predictionData }, { data: lastDayPriceData }] = await Promise.all([
        priceDataRequest,
        predictionDataRequest,
        lastDayPriceDataRequest
    ]);

    const priceDataWithLastDay = priceData?.data;
    if (lastDayPriceData?.data && priceDataWithLastDay) {
        priceDataWithLastDay.splice(-1, 1, lastDayPriceData.data);
    }

    // filter prediction data on the client to prevent redis keys from changing on the server
    const filteredPredictionData = fromDate
        ? predictionData?.data
            ? Object.keys(predictionData.data).reduce((acc, curr) => {
                  if (curr >= fromDate) {
                      return { ...acc, [curr]: predictionData.data[curr] };
                  }
                  return acc;
              }, {})
            : null
        : predictionData?.data;

    return {
        predictionData: filteredPredictionData || null,
        priceData: priceDataWithLastDay,
        metadata: predictionData?.metadata || null
    };
};

export const getWidgetChartDataQuery = (
    selectedSymbol: string,
    authSessionToken?: string,
    initialData?,
    staleRefetchTime?
) => {
    const fromDate = moment().subtract(2, 'years').format('YYYY-MM-DD');
    return {
        queryKey: ['trends-widget-chart-data', selectedSymbol, authSessionToken],
        queryFn: async () =>
            getPricePredictionData({
                ticker: selectedSymbol,
                authSessionToken,
                fromDate,
                saveInPopularTickers: 'false'
            }),
        enabled: !!selectedSymbol,
        staleTime: staleRefetchTime,
        retry: 3,
        initialData
    };
};
