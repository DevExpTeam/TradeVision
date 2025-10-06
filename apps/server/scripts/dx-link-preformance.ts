import { DXLinkFeed, DXLinkWebSocketClient } from '@dxfeed/dxlink-api';
import axios from 'axios';
import { decompressSync, strFromU8 } from 'fflate';
import { sys } from 'typescript';

import { WebSocket } from 'ws';
// import { writeFileSync } from 'fs';
// import { join } from 'path';

// Polyfill for WebSocket
// eslint-disable-next-line @typescript-eslint/no-explicit-any
(global as any)['WebSocket'] = WebSocket;

enum DxFeedDataType {
    STRIKES = 'strikes',
    EXPIRATION = 'expiration',
    CONTRACTS = 'contracts'
}

interface DxFeedOptionsIpfPayload {
    // expDate: list of contracts
    [DxFeedDataType.CONTRACTS]?: { [key: string]: Array<string> };
    // list of expiration dates
    [DxFeedDataType.EXPIRATION]?: Array<string>;
    // list of strikes
    [DxFeedDataType.STRIKES]?: { [key: string]: Array<number> };
}

interface OptionLegDetails {
    ticker: string;
    expirDate: string;
    contractType: 'P' | 'C';
    strike: number;
    volume?: number;
    last?: number;
    openInterest?: number;
    bidPrice?: number;
    askPrice?: number;
    delta?: number;
    gamma?: number;
    theta?: number;
    vega?: number;
    rho?: number;
    phi?: number;
    iv?: number;
    estIv?: number;
}

enum EventType {
    Quote = 'Quote',
    Candle = 'Candle',
    Trade = 'Trade',
    TradeETH = 'TradeETH',
    Summary = 'Summary',
    Profile = 'Profile',
    Greeks = 'Greeks',
    TheoPrice = 'TheoPrice',
    TimeAndSale = 'TimeAndSale',
    Underlying = 'Underlying',
    Order = 'Order',
    Configuration = 'Configuration'
}

enum FeedDataFormat {
    'FULL' = 'FULL',
    'COMPACT' = 'COMPACT'
}

type DxFeedChainMap = { [key: string]: OptionLegDetails };

enum FeedContract {
    'AUTO' = 'AUTO',
    'TICKER' = 'TICKER',
    'HISTORY' = 'HISTORY',
    'STREAM' = 'STREAM'
}

type Subscription = {
    readonly type: string;
    readonly symbol: string;
};

type FeedEventValue = number | string | boolean;

interface FeedEventData {
    [key: string]: FeedEventValue;
}

interface BasicEvent {
    eventType: string;
    eventSymbol: string;
    [key: string]: FeedEventValue;
}

interface IEvent {
    eventType: EventType;
    eventSymbol: string;
    [key: string]: string | number | boolean;
}

export interface DxFeedQuote extends IEvent {
    bidPrice: number | 'NaN';
    askPrice: number | 'NaN';
}

export interface DxFeedGreeks extends IEvent {
    price: number | 'NaN';
    volatility: number | 'NaN';
    delta: number | 'NaN';
    gamma: number | 'NaN';
    theta: number | 'NaN';
    rho: number | 'NaN';
    vega: number | 'NaN';
}

export interface DxFeedTrade extends IEvent {
    dayVolume: number | 'NaN';
}

export interface DxFeedSummary extends IEvent {
    openInterest: number | 'NaN';
}

export const parseOptionContract = (contract: string): OptionLegDetails | null => {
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
    return null;
};

const parseOptionsContractsRawString = (rawString: string): DxFeedOptionsIpfPayload => {
    // const expirationDatesSet = new Set<string>();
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
        // Add unique expiration dates to the set
        // expirationDatesSet.add(expirDate);
        // Add expDate: contract to the map
        if (contracts[expirDate]) {
            contracts[expirDate].push(optionSymbolTrimmed);
        } else {
            contracts[expirDate] = [optionSymbolTrimmed];
        }
        // Add expDate: strikes to the map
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

    const finalStrikeMap: { [key: string]: Array<number> } = {};
    const expirationDates = Array.from(expirationDatesSet).sort();
    for (const key in strikeMap) {
        finalStrikeMap[key] = Array.from(strikeMap[key]).sort();
    }
    return {
        [DxFeedDataType.EXPIRATION]: expirationDates,
        [DxFeedDataType.STRIKES]: finalStrikeMap,
        [DxFeedDataType.CONTRACTS]: contracts
    };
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
            break;
        }
    }
    return optionLegDetails;
};

const getOptionsContractsRawString = async (args: {
    ticker: string;
    username: string;
    password: string;
    expirationDate?: string;
}) => {
    const { ticker, username, password, expirationDate } = args;
    const response = await axios.get<ArrayBuffer>('https://tools.dxfeed.com/ipf', {
        params: {
            UNDERLYING: ticker,
            fields: 'SYMBOL',
            TYPE: 'OPTION',
            compression: 'gzip',
            ...(expirationDate ? { EXPIRATION: expirationDate } : {})
        },
        auth: { username, password },
        responseType: 'arraybuffer',
        decompress: true
    });
    if (response.status !== 200) {
        throw new Error('Failed to get options contracts');
    }
    const bufferArr = response.data;
    return strFromU8(decompressSync(new Uint8Array(bufferArr)));
};

const getDxFeedOptionsIpf = async (args: {
    ticker: string;
    username: string;
    password: string;
    dataTypes: Array<DxFeedDataType>;
    expirationDate?: string;
}): Promise<DxFeedOptionsIpfPayload> => {
    const { ticker, username, password, expirationDate } = args;

    const rawString = await getOptionsContractsRawString({
        ticker,
        username,
        password,
        expirationDate
    });
    const { expiration, strikes, contracts } = parseOptionsContractsRawString(rawString);

    return { expiration, strikes, contracts };
};

export const getDxFeedOptionContracts = async (args: {
    ticker: string;
    expirationDate: string;
    username: string;
    password: string;
}) => {
    const { ticker, expirationDate, username, password } = args;
    const { contracts } = await getDxFeedOptionsIpf({
        ticker,
        username,
        password,
        dataTypes: [DxFeedDataType.CONTRACTS],
        expirationDate
    });
    if (contracts && contracts[expirationDate]) return contracts[expirationDate];
    throw new Error(`No contracts found for ${ticker}`);
};

const getOptionsContracts = async (ticker: string, expirationDate?: string) => {
    const contracts = await getDxFeedOptionContracts({
        ticker,
        expirationDate,
        // username: 'demo',
        // password: 'demo'

        username: 'DXFEED_USERNAME',
        password: 'DXFEED_PASSWORD'
    });
    if (contracts && contracts.length > 0) {
        return contracts;
    }
    throw new Error(`No contracts found for ${ticker}`);
};

const getDxFeedEventKey = (eventSymbol: string, eventType: EventType): string => {
    return `${eventType}-${eventSymbol}`;
};

const isBasicEvent = (event: FeedEventData): event is BasicEvent => {
    return 'eventType' in event && 'eventSymbol' in event;
};

const getDxFeedOptionDetails = async (args: {
    client: DXLinkWebSocketClient;
    eventSymbols: Array<string>;
    eventTypes?: Array<EventType>;
    startTime: number;
}) => {
    const { client, eventSymbols, eventTypes, startTime } = args;

    let firstEventTime: number | null = null;
    let hasReceivedFirstEvent = false;

    const feed = new DXLinkFeed(client, FeedContract.TICKER);
    feed.configure({
        acceptAggregationPeriod: 1,
        acceptDataFormat: FeedDataFormat.COMPACT,
        acceptEventFields: {
            Quote: ['eventSymbol', 'askPrice', 'bidPrice'],
            Trade: ['eventSymbol', 'price', 'size'],
            Greeks: ['eventSymbol', 'price', 'delta', 'gamma', 'theta', 'rho', 'vega'],
            Summary: ['eventSymbol', 'dayOpenPrice', 'dayHighPrice', 'dayLowPrice', 'dayClosePrice']
        }
    });

    const formattedEventSymbols = eventSymbols;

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

    const results: DxFeedChainMap = {};

    const listener = (events: FeedEventData[]) => {
        if (!hasReceivedFirstEvent && events.length > 0) {
            firstEventTime = performance.now();
            hasReceivedFirstEvent = true;
            const timeToFirstEvent = (firstEventTime - startTime) / 1000;
            console.log(`⏱️ Time to first event: ${timeToFirstEvent.toFixed(3)} seconds`);
        }

        events.forEach((event) => {
            if (isBasicEvent(event)) {
                const eventKey = getDxFeedEventKey(event.eventSymbol, event.eventType as EventType);
                const deleted = allKeys.delete(eventKey);
                if (deleted) {
                    results[event.eventSymbol] = parseDxFeedEventToOptionLegDetails(
                        event as IEvent,
                        results[event.eventSymbol]
                    );
                }
            }
        });

        for (const sub of subscriptions) {
            const resultsForSymbol = results[sub.symbol];
            if (resultsForSymbol !== undefined && resultsForSymbol[sub.type] !== undefined) {
                subscriptions.delete(sub);
                feed.removeSubscriptions(sub);
            }
        }
    };

    feed.addEventListener(listener);
    feed.addSubscriptions(...subscriptions);

    while (allKeys.size > 0)
        await new Promise((r) => {
            return setTimeout(r, 100);
        });

    const endTime = performance.now();
    const totalTime = (endTime - startTime) / 1000;
    const processingTime = firstEventTime ? (endTime - firstEventTime) / 1000 : 0;

    console.log('⏱️ Performance Metrics:');
    console.log(`   Total time: ${totalTime.toFixed(3)} seconds`);
    console.log(`   Processing time (after first event): ${processingTime.toFixed(3)} seconds`);

    feed.removeEventListener(listener);
    feed.close();

    return Object.values(results);
};

const token = ''; // generate token by running dxlink-token.ts

const main = async () => {
    console.log('–––––––––––––––––––––––––––––––––––––––––––––');
    console.log('🕒 Starting DXFeed client...');
    const startTime = performance.now();

    const client = new DXLinkWebSocketClient();
    client.connect('wss://tools.dxfeed.com/dxlink-acetrader');
    client.setAuthToken(token);

    // const tickers = ['TSLA', 'AAPL', 'AMZN', 'GOOGL', 'MSFT'];
    // const expirationDates = ['2024-12-06', '2024-12-13', '2024-12-20', '2024-12-27'];

    // NOTE: Uncomment the following block to generate allContracts.json
    // const contractsArr = await getOptionsContracts(ticker, expirationDate);
    // const contractsArr = await getOptionsContracts(ticker, expirationDate);
    // const allContractsArr: string[] = [];
    // for (const ticker of tickers) {
    //     for (const expirationDate of expirationDates) {
    //         try {
    //             const contracts = await getOptionsContracts(ticker, expirationDate);
    //             console.log('🚀 ~ main ~ contracts:', contracts);
    //             allContractsArr.push(...contracts);
    //         } catch (error) {
    //             console.error(`Failed to get contracts for ${ticker} with expiration date ${expirationDate}:`, error);
    //         }
    //     }
    // }
    // const outputFilePath = join(__dirname, 'allContracts2.json');
    // writeFileSync(outputFilePath, JSON.stringify(allContractsArr, null, 2));
    // console.log(`Contracts written to ${outputFilePath}`);

    const allContractsArr = [];
    const allContractsArr2 = [];

    const optionDetailsArr = await getDxFeedOptionDetails({
        client,
        // eventSymbols: contractsArr
        eventSymbols: allContractsArr,
        startTime: startTime
    });

    const endTime = performance.now();
    const totalExecutionTime = (endTime - startTime) / 1000;

    console.log('⏱️ Total execution time:', totalExecutionTime.toFixed(3), 'seconds');
    console.log('–––––––––––––––––––––––––––––––––––––––––––––');
    // console.log('🚀 ~ optionDetailsArr:', optionDetailsArr);

    const startTime2 = performance.now();
    const optionDetailsArr2 = await getDxFeedOptionDetails({
        client,
        eventSymbols: allContractsArr2,
        startTime: startTime2
    });
    const endTime2 = performance.now();
    const totalExecutionTime2 = (endTime2 - startTime2) / 1000;
    console.log('⏱️ Total execution time2:', totalExecutionTime2.toFixed(3), 'seconds');
    console.log('–––––––––––––––––––––––––––––––––––––––––––––');
};

main()
    .then(() => {
        console.log('****** EXIT *****');
        sys.exit(0);
    })
    .catch(console.error);
