import { DEFAULT_PROXY_TIMEOUT_MS, NON_RETRY_STATUSES, ServerEndpoint, USER_AGENT_HEADER } from '@optionswatch/common';
import { ScreenerRecord, ScreenerTickerNameResponse } from '@optionswatch/common';
import { GenericResponse, RequestArgs } from '@optionswatch/common';
import { TIMEOUT_ERROR, checkExist, getRandomElement, sleep } from '../common';
import AbortController from 'abort-controller';
import { StatusCodes } from 'http-status-codes';
import { HttpsProxyAgent } from 'https-proxy-agent';
import _ from 'lodash';
import fetch, { RequestInit } from 'node-fetch';

export function makeUrl(url: string, data: Record<string, any>) {
    const ret: string[] = [];
    for (const d in data) ret.push(encodeURIComponent(d) + '=' + encodeURIComponent(data[d]));
    return `${url}?${ret.join('&')}`;
}

export const getEndpointUrl = (args: {
    baseUrl?: string;
    isDataApi?: boolean;
    endpoint: ServerEndpoint;
    params?: Array<string>;
    query?: Record<string, any>;
    replace?: Record<string, string>;
}) => {
    const { baseUrl, isDataApi, endpoint, params, query, replace } = args;
    let defaultBaseUrl = baseUrl;
    if (!defaultBaseUrl) {
        defaultBaseUrl = isDataApi
            ? process.env.NEXT_PUBLIC_DATA_API_BASE_URL ?? process.env.DATA_API_BASE_URL
            : process.env.NEXT_PUBLIC_SERVICE_BASE_URL ?? process.env.SERVICE_BASE_URL;
    }
    checkExist(defaultBaseUrl);
    let suffix = '';
    let finalEndpoint = endpoint;
    if (query) {
        suffix = '?' + new URLSearchParams(query).toString();
    }
    if (params) {
        suffix = '/' + params.map(encodeURIComponent).join('/');
    }
    if (replace) {
        for (const pattern in replace) {
            finalEndpoint = finalEndpoint.replace(new RegExp(`:${pattern}`), replace[pattern]) as ServerEndpoint;
        }
    }
    const baseUrlEndpoint = new URL(finalEndpoint, defaultBaseUrl).toString();
    return suffix ? `${baseUrlEndpoint}${suffix}` : baseUrlEndpoint;
};

export function isOkStatus(status: StatusCodes): boolean {
    return status >= 200 && status < 400;
}

export function getShifterResidentialProxy(envConfig: {
    shifterProxyList: Array<string>;
    shifterProxyPort: string;
    shifterProxyUserName: string;
    shifterProxyPassword: string;
}): HttpsProxyAgent {
    const selectedProxyIp = getRandomElement(envConfig.shifterProxyList);
    const proxyPort = envConfig.shifterProxyPort;
    const proxyUsername = envConfig.shifterProxyUserName;
    const proxyPass = envConfig.shifterProxyPassword;
    const proxyFullAddress = `http://${proxyUsername}:${proxyPass}@${selectedProxyIp}:${proxyPort}`;
    console.log(`Using proxy: ${proxyFullAddress}`);
    return new HttpsProxyAgent(proxyFullAddress);
}

export async function callApi<T>(
    requestArgs: RequestArgs,
    retryFunction?: (responseJson: T) => boolean,
    rotateProxyFunction?: () => HttpsProxyAgent
): Promise<GenericResponse<T>> {
    const { method, body, headers, numRetries, returnText, bearerToken, requireAuth } = requestArgs;
    if (requireAuth && !bearerToken) {
        return {
            status: StatusCodes.UNAUTHORIZED,
            error: 'Unauthorized'
        };
    }
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), requestArgs.timeout ?? DEFAULT_PROXY_TIMEOUT_MS);
    let currentNumRetries = 0;
    const finalHeaders: HeadersInit = _.isNil(headers)
        ? { ...USER_AGENT_HEADER, Accept: 'application/json' }
        : { ...USER_AGENT_HEADER, ...headers, Accept: 'application/json' };
    if (bearerToken) {
        finalHeaders['Authorization'] = `Bearer ${bearerToken}`;
    }
    if (body) {
        finalHeaders['Content-Type'] = 'application/json';
    }

    if (body && typeof body == 'string') {
        throw new Error('Body must be an object');
    }
    const requestOptions = {
        method: method ?? 'GET',
        headers: finalHeaders,
        body: _.isNil(body) ? undefined : JSON.stringify(body),
        signal: controller.signal as RequestInit['signal']
    };

    let currentStatus = 0;
    let errorText = '';
    while (currentNumRetries == 0 || currentNumRetries <= (numRetries ?? 2)) {
        try {
            const options = rotateProxyFunction ? { ...requestOptions, agent: rotateProxyFunction() } : requestOptions;
            const response = await fetch(requestArgs.url, options);

            const status = response?.status;
            currentStatus = status;
            const isStatusOk = isOkStatus(status);

            let shouldRetry = false;
            let responseData: T | undefined = undefined;
            if (isStatusOk && retryFunction) {
                try {
                    responseData = (await response.json()) as T;
                    shouldRetry = retryFunction(responseData);
                } catch {
                    console.log('Error parsing response json. Defaulting to null');
                }
            }

            if (isStatusOk && !shouldRetry) {
                if (returnText) {
                    const text = await response.text();
                    return { status: status, text };
                }
                // we still need to call .json if retryFunction is not defined
                if (!retryFunction) {
                    try {
                        responseData = (await response.json()) as T;
                    } catch {
                        console.log('Error parsing response json. Defaulting to null');
                    }
                }
                return { status: status, data: responseData };
            }
            if (NON_RETRY_STATUSES.includes(status)) {
                const text = await response.text();
                return { status: status, error: text };
            }
            if (!isStatusOk && !shouldRetry) {
                responseData = await response.json();
                return {
                    status: status,
                    error: (
                        responseData as {
                            message: string;
                        }
                    )?.message
                };
            }
        } catch (error: any) {
            errorText = error.toString();
            if (error.toString().includes('AbortError:')) {
                return {
                    status: StatusCodes.INTERNAL_SERVER_ERROR,
                    error: TIMEOUT_ERROR
                };
            }
        } finally {
            clearTimeout(timeoutId);
            currentNumRetries += 1;
            await sleep(500);
        }
    }
    return {
        status: StatusCodes.INTERNAL_SERVER_ERROR,
        error: `Response Text: ${errorText}. Status Code: ${currentStatus}. Max retries ${
            numRetries ?? 0
        } reached and still failed`
    };
}

export async function getScreenerRecordApi(ticker: string) {
    return await callApi<ScreenerRecord | null>({
        url: getEndpointUrl({
            endpoint: ServerEndpoint.FETCH_SCREENER_DATA_AUTH,
            params: [ticker]
        }),
        method: 'GET',
        requireAuth: false
    });
}

export async function getTickerNameListApi() {
    return await callApi<ScreenerTickerNameResponse>({
        url: getEndpointUrl({
            endpoint: ServerEndpoint.FETCH_SCREENER_TICKER_NAME
        }),
        method: 'GET',
        requireAuth: false
    });
}
