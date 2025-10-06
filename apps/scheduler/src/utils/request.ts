import { callApi, getDateStringXDaysAgo } from '@optionswatch/utils';
import { HttpsProxyAgent } from 'https-proxy-agent';
import { IBarChartResponse, IProxy } from '../screener-scraper/interfaces';

export function getHeaders(xsrfToken: string) {
    return {
        authority: 'www.barchart.com',
        accept: 'application/json',
        'accept-language': 'en-US,en;q=0.9',
        'content-type': 'application/json',
        origin: 'https://www.barchart.com',
        referer: 'https://www.barchart.com/options/stocks-by-sector?orderBy=symbol&orderDir=asc&viewName=145573',
        'sec-ch-ua': '"Chromium";v="118", "Google Chrome";v="118", "Not=A?Brand";v="99"',
        'sec-ch-ua-mobile': '?0',
        'sec-ch-ua-platform': '"macOS"',
        'sec-fetch-dest': 'empty',
        'sec-fetch-mode': 'cors',
        'sec-fetch-site': 'same-origin',
        'user-agent':
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0.0.0 Safari/537.36',
        'x-xsrf-token': xsrfToken.replace('%3D', '='),
        Cookie: ''
    };
}

export function getParams(
    page: number,
    limit = 700,
    {
        symbol,
        listName,
        isFullStock,
        ascending
    }: { symbol?: string; listName?: string; isFullStock?: boolean; ascending?: boolean }
) {
    const fields =
        'symbol,etfName,symbolName,lastPrice,optionsImpliedVolatilityPercentile1y,timeCode,nextEarningsDate,epsDate,dividendExDate,percentChange3m,standardDeviation,weightedAlpha,beta,optionsTotalVolume,optionsTotalOpenInterest,optionsPutCallVolumeRatio,optionsPutCallOpenInterestRatio,optionsWeightedImpliedVolatility,marketCap,percentChange,percentChange2dAgo,historicVolatility30d,symbolCode,symbolType,industryGroup,hasOptions';
    if (symbol) {
        return {
            fields: fields,
            orderBy: 'symbol',
            orderDir: 'asc',
            hasOptions: 'true',
            raw: '1',
            limit: limit.toString(),
            page: page.toString(),
            symbol: symbol,
            isWatchlist: 'true'
        };
    }
    if (listName) {
        return {
            list: listName,
            fields: fields,
            orderBy: 'symbol',
            orderDir: 'asc',
            hasOptions: 'true',
            raw: '1',
            limit: limit.toString(),
            page: page.toString()
        };
    }
    if (isFullStock) {
        const tradingDate = getDateStringXDaysAgo(10);
        const tradingDateQuery = `ge(tradeDate,${tradingDate})`;
        return {
            fields: fields,
            orderBy: 'symbol',
            orderDir: ascending ? 'asc' : 'desc',
            hasOptions: 'true',
            raw: '1',
            limit: limit.toString(),
            page: page.toString(),
            'in(exchange,(NYSE,AMEX,NASDAQ))': '',
            [tradingDateQuery]: ''
        };
    }
    throw new Error('Either list_name or symbol must be provided');
}

export function makeBarchartAPIRequest(headers, params, proxy?: IProxy) {
    return callApi<IBarChartResponse>(
        {
            requireAuth: false,
            url: 'https://www.barchart.com/proxies/core-api/v1/quotes/get?' + new URLSearchParams(params),
            headers,
            method: 'GET'
        },
        null,
        proxy
            ? () =>
                  new HttpsProxyAgent(
                      `http://${proxy.proxyUsername}:${proxy.proxyPass}@${proxy.proxyHost}:${proxy.proxyPort}`
                  )
            : null
    );
}
