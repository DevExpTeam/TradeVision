import { Execution } from '@optionswatch/common';
import moment from 'moment-timezone';
import Papa from 'papaparse';

enum HEADINGS {
    DATE = 0,
    SYMBOL = 2,
    DESCRIPTION = 4,
    ACTION = 1,
    QUANTITY = 5,
    PRICE = 6,
    COMMISSION = 7
}

// main quirk with ETrade exports is that all the number values are abs;
// we need to get the sign based on the action

export function parseETradeTrades(rawData: string): Execution[] | null {
    const data = Papa.parse(rawData)?.data as string[];
    const executions: Execution[] = [];

    for (const row of data) {
        if (row.length < 8) continue;

        const action = row[HEADINGS.ACTION].includes('Buy')
            ? 'BUY'
            : row[HEADINGS.ACTION].includes('Sell')
            ? 'SELL'
            : row[HEADINGS.ACTION] == 'Option Expire'
            ? 'EXP'
            : row[HEADINGS.ACTION] == 'Option Assignment'
            ? 'ASSIGN'
            : row[HEADINGS.ACTION] == 'Option Exercise'
            ? 'EXERCISE'
            : null;

        if (action == null) continue;

        const ts = moment.tz(row[HEADINGS.DATE].split(' ')[0], 'MM/DD/YYYY', 'America/New_York').unix();
        const isOption = row[HEADINGS.SYMBOL].includes('CALL') || row[HEADINGS.SYMBOL].includes('PUT');
        const quantity = parseFloat(row[HEADINGS.QUANTITY]) * (action == 'SELL' || action == 'EXERCISE' ? -1 : 1);
        const price = parseFloat(row[HEADINGS.PRICE]) * -quantity * (isOption ? 100 : 1);

        const symbolSplit = row[HEADINGS.SYMBOL].split(' ');
        const symbol = symbolSplit[0];
        let optionSymbol: string | undefined;
        if (isOption) {
            const [symbol, month, day, year, strike, clp] = symbolSplit;

            optionSymbol = `${symbol} ${day}${month}${year.slice(-2)} ${strike.slice(1)} ${clp[0]}`;

            if (action == 'ASSIGN') {
                optionSymbol += ' (Assignment)';
            } else if (action == 'EXERCISE') {
                optionSymbol += ' (Exercise)';
            }
        }
        executions.push({
            ts,
            symbol,
            quantity,
            price,
            commission: row[HEADINGS.COMMISSION] === 'N/A' ? 0 : parseFloat(row[HEADINGS.COMMISSION]),
            optionSymbol
        });
    }
    return executions;
}
