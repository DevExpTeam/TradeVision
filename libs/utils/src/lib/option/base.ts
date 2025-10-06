import { OptionStrategy, OptionTrade } from '@optionswatch/common';
import _ from 'lodash';
import { blankToNull } from '../common';
// import moment from 'moment';
import moment from 'moment-timezone';

// NVDA 221118 P 00040000
export function composeOptionSymbol(
    stockSymbol: string,
    expiryDateString: string,
    isPut: boolean,
    strikePrice: number
) {
    const expiryDate = moment.tz(`${expiryDateString} 16`, 'YYYY-MM-DD HH', 'America/New_York');
    const expiryDateOptionsFormat = expiryDate.format('YYMMDD');
    const putCallSymbol = isPut ? 'P' : 'C';
    const stikePriceX1000 = Math.round(strikePrice * 1000).toString();
    const strikePriceOptionsFormat = stikePriceX1000.padStart(8, '0');
    return `${stockSymbol}${expiryDateOptionsFormat}${putCallSymbol}${strikePriceOptionsFormat}`;
}

export function decomposeOptionSymbol(optionName: string) {
    const optionNameRegex = /(\S+)(\d{6})([P|C])[0]+(\d+)/gm;
    const results = optionNameRegex.exec(optionName);
    if (_.isNil(results)) {
        throw new Error(`No Regex Result for: ${optionName}`);
    }
    const [stockSymbolTwo, expiryDateString, putOrCallString, strikePriceString] = results.slice(1, 5);
    if (
        _.isNil(stockSymbolTwo) ||
        _.isNil(expiryDateString) ||
        _.isNil(putOrCallString) ||
        _.isNil(strikePriceString)
    ) {
        throw new Error(`Option Name: ${optionName}. Parsed: ${results.slice(1, 5)}`);
    }
    const expiryDateEpoch = moment.tz(`${expiryDateString} 16`, 'YYMMDD HH', 'America/New_York').unix();
    const isPut = putOrCallString === 'P';
    const strikePriceX1000 = parseInt(strikePriceString);
    return {
        stockSymbolTwo,
        expiryDateEpoch,
        isPut,
        strikePriceX1000
    };
}

// DO NOT CHANGE THIS
const OPTION_ITEM_SEPARATOR = '|';

export function symbolizeOptionTrade(optionItem: OptionTrade) {
    const { ticker, expirDate, trades, strategy } = optionItem;
    if (!blankToNull(ticker) || !blankToNull(expirDate) || !blankToNull(trades)) {
        throw new Error('Invalid option trade');
    }
    const optionTradeString = [ticker, expirDate, trades, strategy].join(OPTION_ITEM_SEPARATOR);
    return Buffer.from(optionTradeString).toString('base64');
}

export function desymbolizeOptionTrade(optionItemHash: string) {
    const optionTradeString = Buffer.from(optionItemHash, 'base64').toString();
    const optionTradeArray = optionTradeString.split(OPTION_ITEM_SEPARATOR);
    const [ticker, expirDate, trades, strategyString] = optionTradeArray;
    if (!blankToNull(ticker) || !blankToNull(expirDate) || !blankToNull(trades)) {
        throw new Error('Invalid option trade');
    }
    const strategy = strategyString as OptionStrategy;
    if (!Object.keys(OptionStrategy).includes(strategy)) {
        throw new Error(`Invalid option strategy [${blankToNull(strategy)}]`);
    }
    return { ticker, expirDate, trades, strategy } as OptionTrade;
}

export function generateOptionTradeName(optionItem: OptionTrade) {
    const { ticker, expirDate, trades, strategy } = optionItem;
    return `${ticker} ${expirDate} ${strategy} ${trades}`;
}

export function parseOptionStrategy(strategyString: string): OptionStrategy | null {
    // replace strategy dash with space and capitalize each word
    const rawString = strategyString
        .replaceAll(/-/g, ' ')
        .replaceAll(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.slice(1));
    if (!Object.values(OptionStrategy).includes(rawString as OptionStrategy)) {
        return null;
    }
    return rawString as OptionStrategy;
}

export function stringifyOptionStrategy(strategy: OptionStrategy): string {
    // convert strategy to lowercase and replace spaces with dash
    return strategy.toLowerCase().replace(/ /g, '-');
}
