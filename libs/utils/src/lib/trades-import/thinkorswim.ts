import { Execution } from '@optionswatch/common';
import _ from 'lodash';
import moment from 'moment-timezone';
import Papa from 'papaparse';

type HeadingKeys = 'time' | 'side' | 'symbol' | 'exp' | 'strike' | 'type' | 'qty' | 'price' | 'spread' | 'netPrice';
type IHeadings = {
    [K in HeadingKeys]: number;
};

const HEADINGS: { [key: string]: HeadingKeys } = {
    'Exec Time': 'time',
    Side: 'side',
    Symbol: 'symbol',
    Exp: 'exp',
    Strike: 'strike',
    Type: 'type',
    Qty: 'qty',
    Price: 'price',
    Spread: 'spread',
    'Net Price': 'netPrice'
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

function formatExpiration(expiration: string) {
    // prevents 9SEP22 when it needs to be 09SEP22
    if (!_.isFinite(Number(expiration[1]))) {
        expiration = '0' + expiration;
    }
    return expiration.replaceAll('-', '').replaceAll(' ', '').toUpperCase();
}

function parseAssignment(row: string[], ts: number) {
    const [side, quantity, symbol] = row[4].split(' ');
    return {
        ts,
        symbol,
        quantity: parseFloat(quantity), // * (side == 'Bought' || side == 'BOT' ? 1 : -1),
        price: parseFloat(row[7].replace(',', '')),
        clp: side == 'BOT' || side == 'Bought' ? 'P' : 'C'
    };
}

function parseExpiration(row: string[], ts: number) {
    // Regular expression to match the pattern
    const regex = /^\.([A-Z]+)(\d{2})(\d{2})(\d{2})([CP])(\d+(\.\d+)?)$/;

    const split = row[4].split(' ');
    const [quantity, contract] = split.slice(-2);

    const match = contract.match(regex);

    if (!match) {
        throw new Error('Invalid option string format');
    }

    const [_, symbol, year, month, day, type, strike] = match;

    // Convert month number to month abbreviation
    const monthAbbr = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][
        parseInt(month) - 1
    ];

    // Format the output string
    const optionSymbol = `${symbol} ${day}${monthAbbr}${year} ${parseFloat(strike)} ${type}`;
    return {
        ts,
        optionSymbol,
        quantity: parseFloat(quantity)
    };
}

interface Assignment {
    ts: number;
    symbol: string;
    quantity: number;
    price: number;
    clp: string;
}
interface Commission {
    ts: number;
    symbol: string;
    optionSymbol?: string;
    quantity: number;
    commission: number;
}
interface Expiration {
    ts: number;
    optionSymbol: string;
    quantity: number;
}

//
// Assignments + Commission are located in this section
//
function parseCashBalance(
    data: string[][],
    timezone: string
): null | { assignments: Assignment[]; commissions: Commission[]; expirations: Expiration[] } {
    const beginningIndex = data.findIndex((row) => row[0] == 'Cash Balance');
    if (!beginningIndex) return null;

    const assignments: Assignment[] = [];
    const commissions: Commission[] = [];
    const expirations: Expiration[] = [];

    for (let i = beginningIndex + 2; i < data.length; i++) {
        const row = data[i];
        if (row.length < 9 || row[4] == 'TOTAL') break;

        const ts = moment.tz(row[0] + ' ' + row[1], 'MM/DD/YYYY HH:mm:ss', timezone).unix();

        if (row[4].includes('assignment') || row[4].includes(' UPON ')) {
            assignments.push(parseAssignment(row, ts));
        } else if (row[4].includes('Expiration') && !row[4].includes('Automatic Expiration')) {
            expirations.push(parseExpiration(row, ts));
        } else if (row[6]) {
            const commission = parseFloat(row[6]);

            if (row[4].includes('CALL') || row[4].includes('PUT')) {
                if (row[4].includes('VERTICAL') || row[4].includes('STRANGLE') || row[4].includes('STRADDLE')) {
                    const [_side, quantity, _spread, symbol, _multiplier, exp_date, exp_month, exp_year, strikes, clp] =
                        row[4].replace('(Weeklys) ', '').split(' ');

                    const [s1, s2] = strikes.split('/');

                    const callOrPut = clp.split('/');

                    commissions.push({
                        ts,
                        symbol,
                        optionSymbol: `${symbol} ${exp_date}${exp_month}${exp_year} ${s1} ${callOrPut[0][0]}`,
                        quantity: parseFloat(quantity.replace(',', '')),
                        commission: -commission / 2
                    });
                    commissions.push({
                        ts,
                        symbol,
                        optionSymbol: `${symbol} ${exp_date}${exp_month}${exp_year} ${s2 ?? s1} ${
                            (callOrPut[1] ?? callOrPut[0])[0]
                        }`,
                        // make quantity negative as this leg will be the opposite of the first
                        quantity: parseFloat(quantity.replace(',', '')) * (row[4].includes('VERTICAL') ? -1 : 1),
                        commission: -commission / 2
                    });
                } else if (row[4].includes('IRON CONDOR')) {
                    const split = row[4].replace('(Weeklys) ', '').split(' ');
                    let quantityMultipliers: number[] = [1, 1, 1, 1];

                    if (row[4].includes('~IRON CONDOR')) {
                        quantityMultipliers = row[2].split('/').map((x) => parseFloat(x));
                        split.splice(2, 1);
                    }
                    const [
                        _side,
                        quantity,
                        _spread,
                        _c,
                        symbol,
                        _multiplier,
                        exp_date,
                        exp_month,
                        exp_year,
                        strikes,
                        clp
                    ] = split;

                    const [s1, s2, s3, s4] = strikes.split('/');

                    const [clp1, clp2] = clp.split('/');

                    commissions.push({
                        ts,
                        symbol,
                        optionSymbol: `${symbol} ${exp_date}${exp_month}${exp_year} ${s1} ${clp1[0]}`,
                        quantity: parseFloat(quantity.replace(',', '')) * quantityMultipliers[0],
                        commission: -commission / 4
                    });
                    commissions.push({
                        ts,
                        symbol,
                        optionSymbol: `${symbol} ${exp_date}${exp_month}${exp_year} ${s2} ${clp2[0]}`,
                        quantity: -parseFloat(quantity.replace(',', '')) * quantityMultipliers[1],
                        commission: -commission / 4
                    });
                    commissions.push({
                        ts,
                        symbol,
                        optionSymbol: `${symbol} ${exp_date}${exp_month}${exp_year} ${s3} ${clp1[0]}`,
                        quantity: parseFloat(quantity.replace(',', '')) * quantityMultipliers[2],
                        commission: -commission / 4
                    });
                    commissions.push({
                        ts,
                        symbol,
                        optionSymbol: `${symbol} ${exp_date}${exp_month}${exp_year} ${s4} ${clp2[0]}`,
                        quantity: -parseFloat(quantity.replace(',', '')) * quantityMultipliers[3],
                        commission: -commission / 4
                    });
                } else {
                    const [side, quantity, symbol, _multiplier, exp_date, exp_month, exp_year, strike, clp] = row[4]
                        .replace('(Weeklys) ', '')
                        .split(' ');
                    const isExercise = side == 'EXERCISED';
                    const multiplier = isExercise ? (clp == 'CALL' ? -1 : 1) : 1;

                    commissions.push({
                        ts,
                        symbol,
                        optionSymbol: `${symbol} ${exp_date}${exp_month}${exp_year} ${strike} ${clp[0]}${
                            isExercise ? ' (Exercise)' : ''
                        }`,
                        quantity: parseFloat(quantity.replace(',', '')) * multiplier,
                        commission: -commission
                    });
                }
            } else {
                // this is a stock
                const [_side, quantity, symbol] = row[4].split(' ');
                commissions.push({
                    ts,
                    symbol,
                    quantity: parseFloat(quantity.replace(',', '')),
                    commission: -commission
                });
            }
        }
    }

    return { assignments, commissions, expirations };
}

export function parseThinkOrSwimTrades(rawData: string, timezone: string): Execution[] | null {
    const data = Papa.parse(rawData)?.data as string[][];
    const executions: Execution[] = [];

    const beginningIndex = data.findIndex((row) => row[0].startsWith('Account Trade History'));
    if (!beginningIndex) return null;
    const headingIdx = beginningIndex + 1;
    const loopStartIndex = beginningIndex + 2;

    const headings = getHeadings(data[headingIdx]);
    if (headings == null) return null;

    let ignoreNextExecution = false;

    for (let i = loopStartIndex; i < data.length; i++) {
        const row = data[i];

        if (row.length < 8) continue;
        if (ignoreNextExecution) {
            ignoreNextExecution = false;
            continue;
        }

        const action = row[headings.side];
        if (!['BUY', 'SELL'].includes(action)) continue;

        const isOption = ['CALL', 'PUT'].includes(row[headings.type]);

        const quantity = parseFloat(row[headings.qty]);

        let multiplier = -quantity;
        let optionSymbol: string | undefined;

        if (isOption) {
            multiplier *= 100;

            // target: AAPL 09SEP22 162.5 C
            optionSymbol = `${row[headings.symbol]} ${formatExpiration(row[headings.exp])} ${row[headings.strike]} ${
                row[headings.type][0]
            }`;
        }

        const ts = !row[headings.time]
            ? executions[executions.length - 1].ts
            : moment.tz(row[headings.time], 'MM/DD/YYYY HH:mm:ss', timezone).unix();

        let price = parseFloat(row[headings.price]) * multiplier;

        if (row[headings.spread] == 'EXERCISE STOCK') {
            const clp = row[headings.type][0];
            const stockQty = Math.abs(quantity) * (clp === 'C' ? 100 : -100);
            executions.push({
                ts: ts,
                symbol: row[headings.symbol],
                price: parseFloat(row[headings.netPrice]) * (clp == 'C' ? -stockQty : stockQty),
                quantity: stockQty,
                commission: 0
            });
            price = 0;
            optionSymbol += ' (Exercise)';
            ignoreNextExecution = true;
        }
        executions.push({
            ts,
            symbol: row[headings.symbol],
            quantity,
            price,
            commission: 0,
            optionSymbol
        });
    }

    const cashBalSection = parseCashBalance(data, timezone);

    if (cashBalSection == null) {
        return executions;
    }

    const { assignments, commissions, expirations } = cashBalSection;

    for (const assignment of assignments) {
        const execution = executions.find(
            (row) =>
                !!row.optionSymbol &&
                row.optionSymbol.at(-1)! == assignment.clp &&
                row.ts < assignment.ts &&
                row.quantity < 0 &&
                assignment.symbol == row.symbol
        );
        if (!execution) continue;

        executions.push({
            ts: assignment.ts,
            symbol: execution.symbol,
            quantity: Math.abs(assignment.quantity) / 100,
            price: 0,
            commission: 0,
            optionSymbol: execution.optionSymbol + ' (Assignment)'
        });

        executions.push({
            ts: assignment.ts,
            symbol: execution.symbol,
            price: assignment.price,
            quantity: assignment.quantity,
            commission: 0
        });
    }
    for (const commission of commissions) {
        const execution = executions.find(
            (row) =>
                row.optionSymbol == commission.optionSymbol &&
                row.ts == commission.ts &&
                row.quantity == commission.quantity &&
                commission.symbol == row.symbol
        );
        if (!execution) continue;
        execution.commission = commission.commission;
    }
    for (const expiration of expirations) {
        executions.push({
            ts: expiration.ts,
            symbol: expiration.optionSymbol.split(' ')[0],
            quantity: expiration.quantity,
            price: 0,
            commission: 0,
            optionSymbol: expiration.optionSymbol
        });
    }

    return executions;
}
