import { Execution } from '@optionswatch/common';
import moment from 'moment-timezone';
import Papa from 'papaparse';
import { roundTo } from '../common';
import { parseDollarAmount } from './util';

enum HEADINGS {
    DATE = 0,
    SYMBOL = 3,
    DESCRIPTION = 4,
    ACTION = 5,
    QUANTITY = 6,
    PRICE = 7,
    AMOUNT = 8 // includes commission, so we can derive that value from this
}
function convertDateFormat(dateStr) {
    const monthAbbreviations = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const [month, day, year] = dateStr.split('/');
    const monthAbbreviation = monthAbbreviations[parseInt(month, 10) - 1];
    const yearShort = year.slice(-2);
    return `${day}${monthAbbreviation}${yearShort}`;
}
// function parseDollarAmount(amt: string) {
//     amt = amt.replace(',', '');
//     if (amt.startsWith('(')) {
//         // catch ($1000) format and convert to negative
//         amt = amt.replace('(', '-').replace(')', '');
//     }
//     return roundToDP(parseFloat(amt.replace('$', '')), 2);
// }
function parseOptionSymbol(symbol: string, expiry: string, type: string, strike: string) {
    return `${symbol} ${convertDateFormat(expiry)} ${parseDollarAmount(strike)} ${type[0]}`;
}

export function parseRobinhoodTrades(rawData: string): Execution[] | null {
    const data = Papa.parse(rawData)?.data as string[];
    const executions: Execution[] = [];
    for (const row of data) {
        if (row.length < 8) continue;

        const action = ['Buy', 'BTC', 'BTO'].includes(row[HEADINGS.ACTION])
            ? 'BUY'
            : ['Sell', 'STC', 'STO'].includes(row[HEADINGS.ACTION])
            ? 'SELL'
            : row[HEADINGS.ACTION].includes('OEXP')
            ? 'EXP'
            : row[HEADINGS.ACTION].includes('OASGN')
            ? 'ASSIGN'
            : null;

        if (action == null) continue;

        const ts = moment.tz(row[HEADINGS.DATE].split(' ')[0], 'MM/DD/YYYY', 'America/New_York').unix();

        if (action == 'EXP') {
            // we need to build a buy/sell execution with no price/commission
            const [_o, _e, _f, symbol, expiry, type, strike] = row[HEADINGS.DESCRIPTION].split(' ');
            const isSell = row[HEADINGS.QUANTITY].at(-1) == 'S';
            const quantity = parseFloat(row[HEADINGS.QUANTITY].replace('S', '')) * (isSell ? -1 : 1);
            executions.push({
                ts,
                symbol,
                quantity,
                price: 0,
                commission: 0,
                optionSymbol: parseOptionSymbol(symbol, expiry, type, strike)
            });
            continue;
        }

        const isOption =
            !row[HEADINGS.DESCRIPTION].includes(' Covered ') &&
            (row[HEADINGS.DESCRIPTION].includes(' Call ') || row[HEADINGS.DESCRIPTION].includes(' Put '));
        const quantity = parseFloat(row[HEADINGS.QUANTITY]) * (action == 'SELL' ? -1 : 1);
        const price =
            action == 'ASSIGN' ? 0 : parseDollarAmount(row[HEADINGS.PRICE]) * -quantity * (isOption ? 100 : 1);

        const commission =
            action == 'ASSIGN' ? 0 : roundTo(Math.abs(price - parseDollarAmount(row[HEADINGS.AMOUNT])), 3);

        let optionSymbol: string | undefined;
        if (isOption) {
            const [symbol, expiry, type, strike] = row[HEADINGS.DESCRIPTION].split(' ');
            optionSymbol = parseOptionSymbol(symbol, expiry, type, strike);
            if (action == 'ASSIGN') {
                optionSymbol += ' (Assignment)';
            }
        }
        executions.push({
            // since this is just a day, we should treat it as if it is in NYC time
            ts,
            symbol: row[HEADINGS.SYMBOL],
            quantity,
            price,
            commission,
            optionSymbol
        });
    }
    return executions;
}
