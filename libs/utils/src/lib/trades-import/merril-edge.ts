import { Execution } from '@optionswatch/common';
import moment from 'moment-timezone';
import Papa from 'papaparse';
import { roundTo } from '../common';
import { parseDollarAmount } from './util';

enum HEADINGS {
    DATE = 0,
    SYMBOL = 9,
    ACTION = 7,
    DESCRIPTION = 8,
    QUANTITY = 10,
    PRICE = 11,
    AMOUNT = 12
}

export function parseMerrilEdgeTrades(rawData: string): Execution[] | null {
    const data = Papa.parse(rawData)?.data as string[];

    const executions: Execution[] = [];
    for (const row of data) {
        if (row.length < 8) continue;

        const action = row[HEADINGS.ACTION].includes('Purchase')
            ? 'BUY'
            : row[HEADINGS.ACTION].includes('Sale')
            ? 'SELL'
            : null;

        if (action == null) continue;

        const ts = moment.tz(row[HEADINGS.DATE].split(' ')[0], 'MM/DD/YYYY', 'America/New_York').unix();

        const isOption = false; // TODO

        const quantity = parseFloat(row[HEADINGS.QUANTITY]);
        const price = parseDollarAmount(row[HEADINGS.PRICE]) * -quantity;

        const commission = roundTo(Math.abs(price - parseDollarAmount(row[HEADINGS.AMOUNT])), 3);

        let optionSymbol: string | undefined;
        if (isOption) {
            /* TODO */
        }

        console.log(ts, row[HEADINGS.SYMBOL], quantity, price, commission);

        executions.push({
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
