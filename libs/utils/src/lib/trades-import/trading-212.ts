import { Execution } from '@optionswatch/common';
import moment from 'moment-timezone';
import Papa from 'papaparse';
import { roundTo } from '../common';

type HeadingKeys = 'time' | 'symbol' | 'action' | 'quantity' | 'price';
type IHeadings = {
    [K in HeadingKeys]: number;
};

const HEADINGS: { [key: string]: HeadingKeys } = {
    Time: 'time',
    Ticker: 'symbol',
    Action: 'action',
    'No. of shares': 'quantity',
    'Price / share': 'price'
};

// column positions can vary in TOS exports
// we need to find the correct column positions + check all the ones we need exist
function getHeadings(row: string[]): IHeadings | null {
    const headingPositions = {} as IHeadings;

    for (const [headingName, key] of Object.entries(HEADINGS)) {
        const idx = row.findIndex((heading) => heading == headingName);
        if (idx == -1) {
            return null;
        }
        headingPositions[key] = idx;
    }
    return headingPositions;
}

export function parseTrading212Trades(rawData: string): Execution[] | null {
    const data = Papa.parse(rawData)?.data as string[][];

    const headings = getHeadings(data[0]);

    if (headings == null) return null;

    const executions: Execution[] = [];
    for (const row of data) {
        if (row.length < 8) continue;

        const action = row[headings.action].includes('buy')
            ? 'BUY'
            : row[headings.action].includes('sell')
            ? 'SELL'
            : null;

        if (action == null) continue;
        const formats = ['YYYY-MM-DD HH:mm:ss', 'DD/MM/YYYY HH:mm'];
        const ts = moment.tz(row[headings.time], formats, 'America/New_York').unix();
        const quantity = parseFloat(row[headings.quantity]) * (action === 'BUY' ? 1 : -1);
        const price = roundTo(parseFloat(row[headings.price]) * -quantity, 2);

        executions.push({
            ts,
            symbol: row[headings.symbol],
            quantity,
            price,
            commission: 0
        });
    }
    return executions;
}
