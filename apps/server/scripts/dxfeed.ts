import { EventType, Feed, IEvent } from '@dxfeed/api';
import { OptionLegDetails } from '@optionswatch/common';
import * as CometdNodejsClient from 'cometd-nodejs-client';
import { sys } from 'typescript';
CometdNodejsClient.adapt();

interface DxFeedQuote extends IEvent {
    bidPrice: number | 'NaN';
    askPrice: number | 'NaN';
}

interface DxFeedGreeks extends IEvent {
    price: number | 'NaN';
    volatility: number | 'NaN';
    delta: number | 'NaN';
    gamma: number | 'NaN';
    theta: number | 'NaN';
    rho: number | 'NaN';
    vega: number | 'NaN';
}

interface DxFeedTrade extends IEvent {
    dayVolume: number | 'NaN';
}

interface DxFeedSummary extends IEvent {
    openInterest: number | 'NaN';
}

// type DxFeedEvent = DxFeedQuote | DxFeedGreeks | DxFeedTrade | DxFeedSummary;
type DxFeedChainMap = { [key: string]: OptionLegDetails };

const getDxFeedEventKey = (eventSymbol: string, eventType: EventType): string => {
    return `${eventType}-${eventSymbol}`;
};

const parseOptionContract = (contract: string): OptionLegDetails | null => {
    // Regular expression to match the option contract format
    const regex = /^\.([A-Z]+)(\d{6})([PC])(\d+\.?\d*)/;
    const match = contract.match(regex);
    if (match) {
        const [, ticker, expirDate, contractType, strike] = match;
        return {
            ticker,
            expirDate: `20${expirDate.slice(0, 2)}-${expirDate.slice(2, 4)}-${expirDate.slice(4, 6)}`,
            contractType: contractType as 'C' | 'P',
            strike: parseFloat(strike)
        };
    }
    // Return null if the contract doesn't match the expected format
    return null;
};

const parseDxFeedEventToOptionLegDetails = (
    event: IEvent,
    existingOptionLegDetails?: OptionLegDetails
): OptionLegDetails => {
    const { eventSymbol, eventType } = event;
    const { ticker, expirDate, contractType, strike } = parseOptionContract(eventSymbol);
    const optionLegDetails: OptionLegDetails = existingOptionLegDetails || { ticker, expirDate, contractType, strike };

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

async function main() {
    const feed = new Feed();

    const optionSymbolArr = ['.AAPL240412C170'];
    const eventTypeArr = [EventType.Quote, EventType.Trade, EventType.Greeks, EventType.Summary];
    const allKeys = new Set(
        optionSymbolArr.flatMap((symbol) => eventTypeArr.map((eventType) => getDxFeedEventKey(symbol, eventType)))
    );
    const results: DxFeedChainMap = {};
    let finished = false;
    feed.connect('wss://demo.dxfeed.com/webservice/cometd');

    const unsubscribe = feed.subscribe(eventTypeArr, optionSymbolArr, (event: IEvent) => {
        const eventKey = getDxFeedEventKey(event.eventSymbol, event.eventType);
        if (allKeys.size === 0) {
            finished = true;
        } else {
            // If eventKey is not in allKeys, then `deleted` will be false
            const deleted = allKeys.delete(eventKey);
            if (deleted) {
                results[event.eventSymbol] = parseDxFeedEventToOptionLegDetails(event, results[event.eventSymbol]);
            }
        }
    });

    while (!finished) {
        console.log('WAITING ...');
        await new Promise((r) => setTimeout(r, 100));
    }
    console.log('DONE', results);
    unsubscribe();
    feed.disconnect();
}

// npx ts-node scripts/dxfeed.ts
main()
    .then(() => {
        console.log('****** EXIT *****');
        sys.exit(0);
    })
    .catch(console.error);
