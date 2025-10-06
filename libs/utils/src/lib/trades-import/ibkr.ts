import { Execution } from '@optionswatch/common';
import moment from 'moment-timezone';
import Papa from 'papaparse';
import { roundTo } from '../common';

enum HEADINGS {
    TYPE = 0,
    STOCK_SYMBOL = 2,
    OPTION_SYMBOL = 3,
    CODE = 6, // this code tells us more about the transaction (exercise, assign etc.)
    DATE = 7,
    TIME = 8,
    QTY = 10,
    PROCEEDS = 13, // this is flipped, so we need to negate it
    COMMISSION = 14 // we also negate this to get it positive
}

// function getTimestamp(date: string, time: string): number {
//     const year = date.substring(0, 4);
//     const month = date.substring(4, 6);
//     const day = date.substring(6, 8);

//     const dateTimeStr = `${year}-${month}-${day}T${time}`;
//     return new Date(dateTimeStr).getTime() / 1000;
// }

function isExercise(code: string): boolean {
    return code.endsWith(';Ex');
}
function isAssign(code: string): boolean {
    return code.startsWith('A;');
}
function isExerciseOrAssign(code: string): boolean {
    return isExercise(code) || isAssign(code);
}

export function parseIBKRTrades(rawData: string): Execution[] | null {
    if (!rawData.startsWith('ACCOUNT_INFORMATION')) return null;
    const data = Papa.parse(rawData)?.data as string[];

    const executions: Execution[] = [];
    for (const row of data) {
        if (row.length == 1) continue;
        const isOption = row[HEADINGS.TYPE] == 'OPT_TRD';
        if (!isOption && row[HEADINGS.TYPE] != 'STK_TRD') continue;

        let optionSymbol: undefined | string;
        if (isOption) {
            optionSymbol = row[HEADINGS.OPTION_SYMBOL];
            if (isExercise(row[HEADINGS.CODE])) {
                optionSymbol += ' (Exercise)';
            } else if (isAssign(row[HEADINGS.CODE])) {
                optionSymbol += ' (Assignment)';
            }
        }

        executions.push({
            symbol: isOption ? row[HEADINGS.OPTION_SYMBOL].split(' ')[0] : row[HEADINGS.STOCK_SYMBOL],
            ts: moment.utc(row[HEADINGS.DATE] + row[HEADINGS.TIME], 'YYYYMMDDHH:mm:ss').unix(),
            quantity: parseFloat(row[HEADINGS.QTY]),
            price: -parseFloat(row[HEADINGS.PROCEEDS]),
            commission: roundTo(-parseFloat(row[HEADINGS.COMMISSION]), 3),
            optionSymbol
        });
    }
    return executions;
}
