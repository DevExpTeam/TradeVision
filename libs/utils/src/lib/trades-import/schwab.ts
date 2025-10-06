import { Execution } from '@optionswatch/common';
import moment from 'moment-timezone';
import Papa from 'papaparse';
import { parseDollarAmount } from './util';

enum HEADINGS {
    DATE = 0,
    ACTION = 1,
    SYMBOL = 2,
    DESCRIPTION = 3,
    QUANTITY = 4, // this is always positive, so we need to negate it for sells
    PRICE = 7,
    COMMISSION = 6
}
function convertDateFormat(dateStr) {
    const monthAbbreviations = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const [month, day, year] = dateStr.split('/');
    const monthAbbreviation = monthAbbreviations[parseInt(month, 10) - 1];
    const yearShort = year.slice(-2);
    return `${day}${monthAbbreviation}${yearShort}`;
}

export function parseSchwabTrades(rawData: string): Execution[] | null {
    const data = Papa.parse(rawData)?.data as string[];
    const executions: Execution[] = [];
    for (const row of data) {
        if (row.length < 8) continue;

        const action = row[HEADINGS.ACTION].includes('Buy')
            ? 'BUY'
            : row[HEADINGS.ACTION].includes('Sell')
            ? 'SELL'
            : // TODO this is a guess, need to verify how exercise is represented
            row[HEADINGS.ACTION] == 'Exercised'
            ? 'EXERCISE'
            : row[HEADINGS.ACTION] == 'Assigned'
            ? 'ASSIGNMENT'
            : row[HEADINGS.ACTION] == 'Expired'
            ? 'EXPIRED'
            : null;

        if (action == null) continue;

        const isOption = row[HEADINGS.DESCRIPTION].startsWith('CALL') || row[HEADINGS.DESCRIPTION].startsWith('PUT');
        let price = parseDollarAmount(row[HEADINGS.PRICE]);

        // strange edge case that happens in some exports; just ignore this row
        // occurs when the price per/quantity is very small; the price column is empty
        if (['BUY', 'SELL'].includes(action) && Number.isNaN(price)) {
            continue;
        }

        const commission = parseDollarAmount(row[HEADINGS.COMMISSION]) || 0;
        let quantity = parseInt(row[HEADINGS.QUANTITY]);
        let optionSymbol: string | undefined;
        if (isOption) {
            const [symbol, expiry, strike, type] = row[HEADINGS.SYMBOL].split(' ');
            optionSymbol = `${symbol} ${convertDateFormat(expiry)} ${parseFloat(strike)} ${type}`;
            if (action == 'EXERCISE') {
                optionSymbol += ' (Exercise)';
                quantity *= -1;
                price = 0;
            } else if (action == 'ASSIGNMENT') {
                optionSymbol += ' (Assignment)';
                price = 0;
            } else if (action == 'EXPIRED') {
                price = 0;
            }
        }
        executions.push({
            // since this is just a day, we should treat it as if it is in NYC time
            ts: moment.tz(row[HEADINGS.DATE].split(' ')[0], 'MM/DD/YYYY', 'America/New_York').unix(),
            symbol: isOption ? row[HEADINGS.SYMBOL].split(' ')[0] : row[HEADINGS.SYMBOL],
            quantity: parseFloat(row[HEADINGS.QUANTITY].replace(',', '')) * (action == 'SELL' ? -1 : 1),
            price: price + commission,
            commission: commission,
            optionSymbol: isOption ? optionSymbol : undefined
        });
    }
    return executions;
}
