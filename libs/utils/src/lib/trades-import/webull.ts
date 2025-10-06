import { Execution } from '@optionswatch/common';
import moment from 'moment-timezone';
import Papa from 'papaparse';
import { roundTo } from '../common';

enum HEADINGS {
    SYMBOL = 1,
    ACTION = 2,
    STATUS = 3,
    DESCRIPTION = 4,
    QUANTITY = 5,
    PRICE = 7,
    DATE = 10
}

function parseOptionSymbol(optionSymbol: string): string | undefined {
    // Find the position where the date starts (first occurrence of a digit)
    const dateStartIndex = optionSymbol.search(/\d/);

    // Extract the symbol (all characters before the date)
    const symbol = optionSymbol.slice(0, dateStartIndex);

    // Extract the date (next 6 characters)
    const year = optionSymbol.slice(dateStartIndex, dateStartIndex + 2);
    const month = optionSymbol.slice(dateStartIndex + 2, dateStartIndex + 4);
    const day = optionSymbol.slice(dateStartIndex + 4, dateStartIndex + 6);

    // Extract the option type (next character)
    const optionType = optionSymbol.slice(dateStartIndex + 6, dateStartIndex + 7);

    // Extract the strike price (remaining characters)
    const strikePrice = optionSymbol.slice(dateStartIndex + 7);

    // Convert the strike price to a readable format
    const formattedStrikePrice = parseInt(strikePrice, 10) / 1000;

    // Convert the month number to month name
    const monthNames = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const monthName = monthNames[parseInt(month, 10) - 1];

    if (!year || !month || !day || !optionType || !formattedStrikePrice || !monthName) {
        return undefined;
    }

    // Format the date as DDMYY
    const formattedDate = `${day}${monthName}${year}`;

    // Combine all parts into the desired format
    const formattedOptionSymbol = `${symbol} ${formattedDate} ${formattedStrikePrice} ${optionType}`;

    return formattedOptionSymbol;
}

export function parseWebullTrades(rawData: string): Execution[] | null {
    const data = Papa.parse(rawData)?.data as string[];
    const executions: Execution[] = [];
    for (const row of data) {
        if (row.length < 8) continue;
        if (row[HEADINGS.STATUS] != 'Filled') continue;

        const ts = moment(row[HEADINGS.DATE], 'MM/DD/YYYY HH:mm:ss z').unix();
        const optionSymbol = parseOptionSymbol(row[HEADINGS.SYMBOL]);

        const quantity = parseFloat(row[HEADINGS.QUANTITY]) * (row[HEADINGS.ACTION] == 'Sell' ? -1 : 1);
        const price = roundTo(parseFloat(row[HEADINGS.PRICE]) * -quantity * (optionSymbol ? 100 : 1), 2);

        const symbol = optionSymbol ? optionSymbol.split(' ')[0] : row[HEADINGS.SYMBOL];

        executions.push({
            ts,
            symbol,
            quantity,
            price,
            commission: 0,
            optionSymbol
        });
    }
    return executions;
}
