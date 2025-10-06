import { EventType, IEvent } from '@dxfeed/api';
import {
    DxFeedChainMap,
    DxFeedDataType,
    DxFeedGreeks,
    DxFeedOptionsIpfPayload,
    DxFeedQuote,
    DxFeedSummary,
    DxFeedTrade,
    OptionLegDetails
} from '@optionswatch/common';
import axios from 'axios';
import CryptoJS from 'crypto-js';
import { decompressSync, strFromU8 } from 'fflate';
import Redis from 'ioredis';
import { redisGet, redisSet } from '../common';
import { OptionKeyFields } from './single';

import {
    DXLinkFeed,
    DXLinkWebSocketClient,
    FeedContract,
    FeedDataFormat,
    type FeedEventData,
    type FeedEventValue,
    type Subscription
} from '@dxfeed/dxlink-api';
import { DXFEED_USER_IDS } from './dxfeed-user-ids';

const CACHE_SECONDS = 60 * 30;

export const parseOptionContract = (contract: string): OptionLegDetails | null => {
    // Regular expression to match the option contract format
    const regex = /^\.([A-Z]+)([0-9]{1})?(\d{6})([PC])(\d+\.?\d*)/;
    const match = contract.match(regex);
    if (match) {
        const [, ticker, tickerInt, expirDate, contractType, strike] = match;
        return {
            ticker: ticker + (tickerInt ?? ''),
            expirDate: `20${expirDate.slice(0, 2)}-${expirDate.slice(2, 4)}-${expirDate.slice(4, 6)}`,
            contractType: contractType as 'C' | 'P',
            strike: parseFloat(strike)
        };
    }
    // Return null if the contract doesn't match the expected format
    return null;
};

export const getDxFeedOptionsDateId = (expirationDate: string): string => {
    const dateObj = new Date(expirationDate);
    const year = dateObj.getFullYear().toString().slice(-2); // Get the last 2 digits of the year
    const month = ('0' + (dateObj.getMonth() + 1)).slice(-2); // Get the month, +1 because January is 0
    const day = ('0' + dateObj.getDate()).slice(-2); // Get the day
    return year + month + day;
};

// TODO: DUP CODE FROM toOptionSymbol. REMOVE THIS METHOD
export const composeDxFeedOptions = (args: OptionKeyFields) => {
    const { ticker, expirationDate, callOrPut, strike } = args;
    // convert 2024-04-12 to 240412
    const dateId = getDxFeedOptionsDateId(expirationDate);
    const contractType = callOrPut === 'call' ? 'C' : 'P';
    return `.${ticker}${dateId}${contractType}${strike}`;
};

const getOptionsContractsRawString = async (args: {
    ticker: string;
    username: string;
    password: string;
    expirationDate?: string;
}) => {
    const { ticker, username, password, expirationDate } = args;
    console.log(
        `DXFEED DEBUG - Fetching raw contracts data for ${ticker}${
            expirationDate ? `, expiration: ${expirationDate}` : ''
        }`
    );
    const startTime = performance.now();

    try {
        const response = await axios.get<ArrayBuffer>('https://tools.dxfeed.com/ipf', {
            params: {
                UNDERLYING: ticker,
                TYPE: 'OPTION',
                compression: 'gzip',
                ...(expirationDate ? { EXPIRATION: expirationDate } : {})
            },
            auth: { username, password },
            responseType: 'arraybuffer',
            decompress: true
        });
        if (response.status !== 200) {
            throw new Error(`Failed to get options contracts. . ${ticker} ${expirationDate}`);
        }

        const bufferArr = response.data;
        const result = strFromU8(decompressSync(new Uint8Array(bufferArr)));

        return result;
    } catch (error) {
        console.error(`DXFEED DEBUG - Error fetching raw contracts: ${error}. ${ticker} ${expirationDate}`);
        throw error;
    }
};

const parseOptionsContractsRawString = (rawString: string): DxFeedOptionsIpfPayload => {
    console.log(`DXFEED DEBUG - Starting to parse raw contracts string.`);
    const startTime = performance.now();

    const strikeMap: { [key: string]: Set<number> } = {};
    const contracts: { [key: string]: Array<string> } = {};
    const expDatesByTicker: { [key: string]: Array<string> } = {};

    for (const line of rawString.split('\r\n')) {
        if (line.includes('::')) continue;
        if (line.includes('COMPLETE')) break;
        const [, optionSymbol] = line.split(',');
        const optionSymbolTrimmed = optionSymbol.trim();
        const parsedContract = parseOptionContract(optionSymbolTrimmed);
        if (!parsedContract) continue;
        const { strike, expirDate, ticker } = parsedContract;
        if (expDatesByTicker[ticker]) {
            expDatesByTicker[ticker].push(expirDate);
        } else {
            expDatesByTicker[ticker] = [expirDate];
        }
        if (contracts[expirDate]) {
            contracts[expirDate].push(optionSymbolTrimmed);
        } else {
            contracts[expirDate] = [optionSymbolTrimmed];
        }
        if (strikeMap[expirDate]) {
            strikeMap[expirDate].add(strike);
        } else {
            strikeMap[expirDate] = new Set([strike]);
        }
    }

    const tickers = Object.keys(expDatesByTicker);
    const tickerWithMostExpDates = tickers.length
        ? tickers.reduce((a, b) => (expDatesByTicker[a].length > expDatesByTicker[b].length ? a : b))
        : null;

    const expirationDatesSet = new Set<string>(tickerWithMostExpDates ? expDatesByTicker[tickerWithMostExpDates] : []);
    const expirationDates = Array.from(expirationDatesSet).sort();

    const finalStrikeMap: { [key: string]: Array<number> } = {};
    for (const key in strikeMap) {
        finalStrikeMap[key] = Array.from(strikeMap[key]).sort();
    }

    const endTime = performance.now();
    console.log(`DXFEED DEBUG - Parsing complete in ${((endTime - startTime) / 1000).toFixed(2)} seconds`);
    console.log(`DXFEED DEBUG - Found ${expirationDates.length} expiration dates`);
    console.log(`DXFEED DEBUG - Found strikes for ${Object.keys(finalStrikeMap).length} dates`);

    return {
        [DxFeedDataType.EXPIRATION]: expirationDates,
        [DxFeedDataType.STRIKES]: finalStrikeMap,
        [DxFeedDataType.CONTRACTS]: contracts
    };
};

const getDxFeedDataTypeRedisKeyMap = (ticker: string): { [key: string]: string } => {
    const expDatesRedisKey = `${ticker}-options-expiration-dates`;
    const strikesRedisKey = `${ticker}-options-strikes`;
    const contractRedisKey = `${ticker}-options-contracts`;
    return {
        [DxFeedDataType.EXPIRATION]: expDatesRedisKey,
        [DxFeedDataType.STRIKES]: strikesRedisKey,
        [DxFeedDataType.CONTRACTS]: contractRedisKey
    };
};

const getOptionsContractsCachedData = async (args: {
    ticker: string;
    queryDataTypes: Array<DxFeedDataType>;
    redis: Redis;
}): Promise<DxFeedOptionsIpfPayload | undefined> => {
    const { ticker, queryDataTypes, redis } = args;
    const map = getDxFeedDataTypeRedisKeyMap(ticker);
    const cachedData: DxFeedOptionsIpfPayload = {};
    for (const dataType of Object.keys(map)) {
        const matched = queryDataTypes.includes(dataType as DxFeedDataType);
        if (!matched) continue;
        const redisKey = map[dataType];
        if (dataType === DxFeedDataType.EXPIRATION) {
            const cachedExpirationDates = await redisGet<Array<string>>(redis, redisKey, true);
            if (cachedExpirationDates) {
                cachedData[dataType] = cachedExpirationDates;
            }
        }
        if (dataType === DxFeedDataType.STRIKES) {
            const cachedStrikes = await redisGet<{ [key: string]: Array<number> }>(redis, redisKey, true);
            if (cachedStrikes) {
                cachedData[dataType] = cachedStrikes;
            }
        }
        if (dataType === DxFeedDataType.CONTRACTS) {
            const cachedContracts = await redisGet<{ [key: string]: Array<string> }>(redis, redisKey, true);
            if (cachedContracts) {
                cachedData[dataType] = cachedContracts;
            }
        }
    }
    return Object.keys(cachedData).length > 0 ? cachedData : undefined;
};

const getDxFeedOptionsIpf = async (args: {
    redis: Redis;
    ticker: string;
    username: string;
    password: string;
    dataTypes: Array<DxFeedDataType>;
    expirationDate?: string;
}): Promise<DxFeedOptionsIpfPayload> => {
    const { username, password, redis, dataTypes, expirationDate } = args;
    const { ticker } = args;

    const cachedData = await getOptionsContractsCachedData({
        ticker,
        queryDataTypes: dataTypes,
        redis
    });
    if (cachedData) {
        return cachedData;
    }

    const redisKeyMap = getDxFeedDataTypeRedisKeyMap(ticker);
    const rawString = await getOptionsContractsRawString({
        ticker,
        username,
        password,
        expirationDate
    });
    const { expiration, strikes, contracts } = parseOptionsContractsRawString(rawString);
    if (expiration && expiration.length > 0) {
        await redisSet(redis, redisKeyMap[DxFeedDataType.EXPIRATION], expiration, {
            ex: CACHE_SECONDS,
            asJson: true
        });
    }
    if (strikes && Object.keys(strikes).length > 0) {
        await redisSet(redis, redisKeyMap[DxFeedDataType.STRIKES], strikes, {
            ex: CACHE_SECONDS,
            asJson: true
        });
    }
    if (contracts && Object.keys(contracts).length > 0) {
        await redisSet(redis, redisKeyMap[DxFeedDataType.CONTRACTS], contracts, {
            ex: CACHE_SECONDS,
            asJson: true
        });
    }
    return { expiration, strikes, contracts };
};

export const getDxFeedOptionContracts = async (args: {
    redis: Redis;
    ticker: string;
    expirationDate: string;
    username: string;
    password: string;
}) => {
    const { ticker, expirationDate, username, password, redis } = args;
    const { contracts } = await getDxFeedOptionsIpf({
        ticker,
        username,
        password,
        redis,
        dataTypes: [DxFeedDataType.CONTRACTS]
        // expirationDate
    });
    if (contracts && contracts[expirationDate]) return contracts[expirationDate];
    throw new Error(`No contracts found for ${ticker}`);
};

export const getDxFeedExpirationDates = async (args: {
    redis: Redis;
    ticker: string;
    username: string;
    password: string;
}) => {
    const { ticker, username, password, redis } = args;
    const { expiration } = await getDxFeedOptionsIpf({
        ticker,
        username,
        password,
        redis,
        dataTypes: [DxFeedDataType.EXPIRATION]
    });
    if (expiration) return expiration;
    throw new Error(`No expiration dates found for ${ticker}`);
};

export const getDxFeedStrikes = async (args: {
    redis: Redis;
    ticker: string;
    expirationDate: string;
    username: string;
    password: string;
}) => {
    const { ticker, expirationDate, username, password, redis } = args;
    const { strikes } = await getDxFeedOptionsIpf({
        ticker,
        username,
        password,
        redis,
        dataTypes: [DxFeedDataType.STRIKES]
        // expirationDate
    });
    if (strikes && strikes[expirationDate]) return strikes[expirationDate];
    throw new Error(`No strikes found for ${ticker} on ${expirationDate}`);
};

const getDxFeedEventKey = (eventSymbol: string, eventType: EventType): string => {
    return `${eventType}-${eventSymbol}`;
};

const parseDxFeedEventToOptionLegDetails = (
    event: IEvent,
    existingOptionLegDetails?: OptionLegDetails
): OptionLegDetails => {
    const { eventSymbol, eventType } = event;
    const parsedOptionContract = parseOptionContract(eventSymbol);
    if (!parsedOptionContract) {
        throw new Error(`Invalid option contract symbol: ${eventSymbol}`);
    }
    const { ticker, expirDate, contractType, strike } = parsedOptionContract;
    const optionLegDetails: OptionLegDetails = existingOptionLegDetails || {
        ticker,
        expirDate,
        contractType,
        strike
    };

    switch (eventType) {
        case EventType.Quote: {
            const quoteEvent = event as DxFeedQuote;
            optionLegDetails.bidPrice = quoteEvent.bidPrice === 'NaN' ? undefined : quoteEvent.bidPrice;
            optionLegDetails.askPrice = quoteEvent.askPrice === 'NaN' ? undefined : quoteEvent.askPrice;
            break;
        }
        case EventType.Greeks: {
            const greeksEvent = event as DxFeedGreeks;
            optionLegDetails.iv = greeksEvent.volatility === 'NaN' ? undefined : greeksEvent.volatility;
            optionLegDetails.delta = greeksEvent.delta === 'NaN' ? undefined : greeksEvent.delta;
            optionLegDetails.gamma = greeksEvent.gamma === 'NaN' ? undefined : greeksEvent.gamma;
            optionLegDetails.theta = greeksEvent.theta === 'NaN' ? undefined : greeksEvent.theta;
            optionLegDetails.rho = greeksEvent.rho === 'NaN' ? undefined : greeksEvent.rho;
            optionLegDetails.vega = greeksEvent.vega === 'NaN' ? undefined : greeksEvent.vega;
            break;
        }
        case EventType.Trade: {
            const tradeEvent = event as DxFeedTrade;
            optionLegDetails.volume = tradeEvent.dayVolume === 'NaN' ? undefined : tradeEvent.dayVolume;
            break;
        }
        case EventType.Summary: {
            const summaryEvent = event as DxFeedSummary;
            optionLegDetails.openInterest = summaryEvent.openInterest === 'NaN' ? undefined : summaryEvent.openInterest;
            if (!optionLegDetails.volume) {
                optionLegDetails.volume = summaryEvent.prevDayVolume === 'NaN' ? undefined : summaryEvent.prevDayVolume;
            }
            break;
        }
    }
    return optionLegDetails;
};

interface BasicEvent {
    eventType: string;
    eventSymbol: string;
    [key: string]: FeedEventValue;
}

const isBasicEvent = (event: FeedEventData): event is BasicEvent => {
    return 'eventType' in event && 'eventSymbol' in event;
};

const TICKER_MAP = {}; // use it if need to map ticker. E.g. SPX: 'SPXW'

export const getDxFeedOptionDetails = async (args: {
    client: DXLinkWebSocketClient;
    eventSymbols: Array<string>;
    eventTypes?: Array<EventType>;
}) => {
    const { client, eventSymbols, eventTypes } = args;
    if (!client) {
        throw new Error('DXFEED DEBUG - No client provided to getDxFeedOptionDetails');
    }
    console.log(`DXFEED DEBUG - Getting option details for ${eventSymbols.length} symbols.  ${eventSymbols[0]}`);
    const startTime = performance.now();

    const feed = new DXLinkFeed(client, FeedContract.TICKER);
    feed.configure({
        acceptAggregationPeriod: 1,
        acceptDataFormat: FeedDataFormat.FULL
    });

    console.log('DXFEED DEBUG - Feed configured');

    const formattedEventSymbols = eventSymbols.map((item) => {
        for (const key in TICKER_MAP) {
            const regex = new RegExp(`(?<=\\.)${key}(?=\\d)`, 'g');
            if (regex.test(item)) {
                return item.replace(regex, TICKER_MAP[key]);
            }
        }
        return item;
    });

    const eventTypeArr = eventTypes ?? [EventType.Quote, EventType.Trade, EventType.Greeks, EventType.Summary];
    const allKeys = new Set(
        formattedEventSymbols.flatMap((symbol) => eventTypeArr.map((eventType) => getDxFeedEventKey(symbol, eventType)))
    );

    const subscriptions = new Set(
        formattedEventSymbols.flatMap((symbol) =>
            eventTypeArr.map<Subscription>((type) => ({
                type,
                symbol
            }))
        )
    );

    console.log(`DXFEED DEBUG - Created ${subscriptions.size} subscriptions, ${eventSymbols[0]}`);
    console.log(`DXFEED DEBUG - Waiting for ${allKeys.size} events, ${eventSymbols[0]}`);

    const results: DxFeedChainMap = {};
    let processedEvents = 0;

    const listener = (events: FeedEventData[]) => {
        events.forEach((event) => {
            if (isBasicEvent(event)) {
                const eventKey = getDxFeedEventKey(event.eventSymbol, event.eventType as EventType);
                const deleted = allKeys.delete(eventKey);
                if (deleted) {
                    processedEvents++;
                    results[event.eventSymbol] = parseDxFeedEventToOptionLegDetails(
                        event as IEvent,
                        results[event.eventSymbol]
                    );
                }
            }
        });

        for (const sub of subscriptions) {
            const eventKey = getDxFeedEventKey(sub.symbol, sub.type as EventType);
            if (!allKeys.has(eventKey)) {
                subscriptions.delete(sub);
                feed.removeSubscriptions(sub);
            }
        }
    };

    feed.addEventListener(listener);
    feed.addSubscriptions(...subscriptions);

    let timeoutCounter = 0;
    while (allKeys.size > 0) {
        await new Promise((r) => setTimeout(r, 100));
        timeoutCounter += 100;

        // Optional: Add a timeout condition
        if (timeoutCounter >= 2500) {
            console.log(
                `DXFEED DEBUG - Timeout reached waiting for events. Symbols with no data: ${JSON.stringify([
                    ...allKeys
                ])}`
            );

            throw new Error('DX_TIMEOUT');
        }
    }

    feed.removeEventListener(listener);
    feed.close();

    const endTime = performance.now();
    console.log(
        `DXFEED DEBUG - getDxFeedOptionDetails completed in ${((endTime - startTime) / 1000).toFixed(2)} seconds. ${
            eventSymbols[0]
        }`
    );
    console.log(`DXFEED DEBUG - Returning ${Object.values(results).length} results. ${eventSymbols[0]}`);

    return Object.values(results);
};

// const hashString = (str: string): number => {
//     let hash = 0;
//     for (let i = 0; i < str.length; i++) {
//         hash = (hash << 5) - hash + str.charCodeAt(i);
//         hash = hash & hash;
//     }
//     return Math.abs(hash);
// };

// const DXFEED_PERCENTAGE = 10;

export const dxFeedEnabledForUserId = (userId?: string): boolean => {
    if (userId && DXFEED_USER_IDS.includes(userId)) return true;
    return false;
    // const hash = hashString(userId);
    // const normalizedHash = hash % 100;
    // return normalizedHash < DXFEED_PERCENTAGE;
};

// Generate dxFeed API Self-Signed Token
export const createDxLinkAuthToken = (secret, issuer, session, message, days) => {
    const notBeforeTime = '';
    const expirationDate = new Date();
    expirationDate.setDate(expirationDate.getDate() + days);
    const expirationTime = expirationDate.getTime();
    const issuedAtTime = Date.now();

    const payload = [issuer, session, notBeforeTime, expirationTime, issuedAtTime, message].join(',');

    const encodedPayload = Buffer.from(encodeURI(payload)).toString('base64').split('=')[0];

    const hash = CryptoJS.HmacSHA256(encodedPayload, encodeURI(secret));

    const signature = CryptoJS.enc.Base64.stringify(hash).split('=')[0].replace(/\+/g, '-').replace(/\//g, '_');

    return `${encodedPayload}.${signature}`;
};
