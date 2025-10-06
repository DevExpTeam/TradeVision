import { Execution } from '@optionswatch/common';
import moment from 'moment-timezone';
import Papa from 'papaparse';
import { parseDollarAmount } from './util';

enum HEADINGS {
    DATE = 0,
    SYMBOL = 4,
    INSTRUMENT = 5,
    ACTION = 3,
    SUB_TYPE = 2,
    DESCRIPTION = 6,
    QUANTITY = 8,
    PRICE = 7,
    COMMISSION = 10,
    FEES = 11,
    EXPIRATION_DATE = 15,
    STRIKE = 16,
    CLP = 17
}

function convertDateFormat(dateStr: string) {
    const monthAbbreviations = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const [month, day, year] = dateStr.split('/');
    const monthAbbreviation = monthAbbreviations[parseInt(month, 10) - 1];
    const yearShort = year.slice(-2);
    return `${day}${monthAbbreviation}${yearShort}`;
}

function parseOptionString(str: string) {
    const regex = /^([A-Z]+)\s+(\d{2})(\d{2})(\d{2})([CP])(\d{8})$/;
    const match = str.match(regex);

    if (!match) {
        throw new Error('invalid option string');
    }
    const [, symbol, year, month, day, type, strike] = match;
    const monthAbbr = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][
        parseInt(month) - 1
    ];

    return `${symbol} ${day}${monthAbbr}${year} ${parseFloat(strike) / 1000} ${type}`;
}

export function parseTastyTradeTrades(rawData: string): Execution[] | null {
    const data = Papa.parse(rawData)?.data as string[];

    const executions: Execution[] = [];
    for (const row of data) {
        if (row.length < 8) continue;

        const action =
            row[HEADINGS.ACTION] == 'BUY_TO_OPEN' || row[HEADINGS.ACTION] == 'BUY_TO_CLOSE'
                ? 'BUY'
                : row[HEADINGS.ACTION] == 'SELL_TO_OPEN' || row[HEADINGS.ACTION] == 'SELL_TO_CLOSE'
                ? 'SELL'
                : row[HEADINGS.SUB_TYPE] == 'Assignment'
                ? 'ASSIGN'
                : row[HEADINGS.SUB_TYPE] == 'Expiration'
                ? 'EXP'
                : null;

        if (action == null) continue;

        if (row[HEADINGS.INSTRUMENT] == 'Future Option') continue;
        const ts = moment(row[HEADINGS.DATE], 'YYYY-MM-DDTHH:mm:ssZZ').unix();

        const isOption = !!row[HEADINGS.STRIKE];
        const quantity = parseFloat(row[HEADINGS.QUANTITY]) * (action == 'SELL' ? -1 : 1);
        const price = parseDollarAmount(row[HEADINGS.PRICE]);

        const commission = parseFloat(row[HEADINGS.COMMISSION]);
        const fees = parseFloat(row[HEADINGS.FEES]);

        const finalCommission = Math.abs((Number.isNaN(commission) ? 0 : commission) + (Number.isNaN(fees) ? 0 : fees));

        const symbol = row[HEADINGS.SYMBOL].split(' ')[0];

        let optionSymbol: string | undefined;
        if (isOption) {
            optionSymbol = parseOptionString(row[HEADINGS.SYMBOL]);

            if (action == 'ASSIGN') {
                optionSymbol += ' (Assignment)';
            } else if (action == 'EXP') {
                optionSymbol += ' (Expiration)';
            }

            // const formattedExpiration = convertDateFormat(row[HEADINGS.EXPIRATION_DATE]);
            // optionSymbol = `${symbol} ${formattedExpiration} ${parseFloat(row[HEADINGS.STRIKE])} ${
            //     row[HEADINGS.CLP][0]
            // }`;
        }

        executions.push({
            ts,
            symbol,
            quantity,
            price,
            commission: finalCommission,
            optionSymbol
        });
    }
    return executions;
}
