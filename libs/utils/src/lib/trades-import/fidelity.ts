import { Execution } from '@optionswatch/common';
import _ from 'lodash';
import moment from 'moment-timezone';
import Papa from 'papaparse';
import { roundTo } from '../common';

type HeadingKeys = 'date' | 'action' | 'symbol' | 'description' | 'quantity' | 'price' | 'commission' | 'fees';
type IHeadings = {
    [K in HeadingKeys]: number;
};

const HEADINGS: { [key: string]: HeadingKeys } = {
    'Run Date': 'date',
    Action: 'action',
    Symbol: 'symbol',
    Description: 'description',
    Quantity: 'quantity',
    Price: 'price',
    Commission: 'commission',
    Fees: 'fees'
};

function getHeadings(row: string[]): IHeadings | null {
    const headingPositions = {} as IHeadings;

    for (const [headingName, key] of Object.entries(HEADINGS)) {
        // we use startsWith because some exports have headings that end with ' ($)'
        const idx = row.findIndex((heading) => heading.startsWith(headingName));
        if (idx == -1) {
            return null;
        }
        headingPositions[key] = idx;
    }
    return headingPositions;
}

export function parseFidelityTrades(rawData: string): Execution[] | null {
    const data = Papa.parse(rawData)?.data as string[][];
    if (data.length == 0) return null;
    const headingIndex = data.findIndex((row) => row.filter((cell) => !!cell).length >= 8);
    if (headingIndex == -1) return null;
    const headings = getHeadings(data[headingIndex]);
    if (data[headingIndex + 1].length == 12) {
        // this has been incorrectly parsed, and we need to modify
        for (let i = headingIndex + 1; i < data.length; i++) {
            const row = data[i];

            if (!row[1]) break;

            const cellToFix = row[1];
            const split = cellToFix.split(',');
            split[1] = split[1].replace('"', '');
            data[i] = [...row.slice(0, 1), split[0], split[1], ...row.slice(2)];
        }
    }
    if (!headings) return null;
    const executions: Execution[] = [];
    for (const row of data) {
        if (row.length < 8) continue;

        const action = row[headings.action].includes('YOU BOUGHT')
            ? 'BUY'
            : row[headings.action].includes('YOU SOLD')
            ? 'SELL'
            : row[headings.action].includes('ASSIGNED as of')
            ? 'ASSIGNMENT'
            : row[headings.action].includes('EXPIRED ')
            ? 'EXPIRED'
            : null;
        if (action == null) continue;

        const description = row[headings.description].replace(' ', '');
        const isOption = description.startsWith('CALL') || description.startsWith('PUT');
        const quantity = parseFloat(row[headings.quantity]);
        let price =
            action == 'ASSIGNMENT' || action == 'EXPIRED' ? 0 : roundTo(parseFloat(row[headings.price]) * -quantity, 2);

        const commission = parseFloat(row[headings.commission]);
        const fees = parseFloat(row[headings.fees]);
        const finalCommission = (_.isNaN(commission) ? 0 : commission) + (_.isNaN(fees) ? 0 : fees);

        let optionSymbol: string | undefined;
        let symbol = row[headings.symbol].replaceAll(' ', '');

        if (!symbol) continue;

        if (isOption) {
            price = price * 100;
            const split = description.split(' ');

            const [clp, underlyingSymbol] = [split[0][0], split[1].replace('(', '').replace(')', '')];

            const year = split.at(-4);
            const day = split.at(-5);
            const month = split.at(-6);

            const strike = split.at(-3)?.replace('$', '');

            optionSymbol = `${underlyingSymbol} ${day}${month}${year} ${parseFloat(strike!)} ${clp}`;
            symbol = underlyingSymbol;

            // if (action == 'EXERCISE') {
            //     optionSymbol += ' (Exercise)';
            //     quantity *= -1;
            //     price = 0;

            if (action == 'ASSIGNMENT') {
                optionSymbol += ' (Assignment)';
            }
        }
        executions.push({
            // since this is just a day, we should treat it as if it is in NYC time
            ts: moment.tz(row[headings.date].replaceAll(' ', ''), 'MM/DD/YYYY', 'America/New_York').unix(),
            symbol,
            quantity,
            price,
            commission: finalCommission,
            optionSymbol
        });
    }
    return executions;
}
