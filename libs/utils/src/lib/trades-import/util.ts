import {
    AssetType,
    Broker,
    Execution,
    ExecutionWithBackup,
    ManualExecution,
    TABLE_FIELDS,
    TABLE_REQUIRED_FIELDS,
    Trade
} from '@optionswatch/common';
import _ from 'lodash';
import { roundTo } from '../common';
import { getOptionSymbol, isExerciseOrAssign } from './helper';

function isValidNumber(value: any) {
    return _.isNumber(value) && _.isFinite(value);
}

class RunningTrade {
    private finalTrade: Trade;
    private openAssets: { [key: string]: number } = {};
    private settlementEvents: { execution: Execution; shareQuantity: number }[] = [];

    constructor(execution: Execution, private broker: Broker) {
        this.finalTrade = {
            ts: execution.ts,
            symbol: execution.symbol.split(' ')[0],
            executions: [],
            isOpen: true,
            broker: this.broker,
            assetType: execution.optionSymbol ? AssetType.OPTION : AssetType.STOCK
        };
        this.addExecution(execution);
    }

    isClosed() {
        return !this.finalTrade.isOpen;
    }

    getTrade() {
        return this.finalTrade;
    }

    hasSettlementEvents() {
        return this.settlementEvents.length > 0;
    }

    getSettlementEvents() {
        return this.settlementEvents;
    }

    addExecution(execution: Execution) {
        const key = getOptionSymbol(execution) || execution.symbol;

        // check if this is an expiration with no opening trade
        // we want to ignore those
        if (!isExerciseOrAssign(execution) && execution.price == 0 && !this.openAssets[key]) {
            return;
        }

        this.openAssets[key] = (this.openAssets[key] ?? 0) + execution.quantity;
        const allPositions = Object.values(this.openAssets);
        this.finalTrade.executions.push(execution);
        this.finalTrade.isOpen = allPositions.some((row) => row !== 0);

        if (isExerciseOrAssign(execution)) {
            const isAssign = execution.optionSymbol!.endsWith('Assignment)');
            const isCall = execution.optionSymbol!.includes(' C ');
            const sign = isAssign ? (isCall ? -1 : 1) : isCall ? 1 : -1;
            const shareQuantity = Math.abs(execution.quantity) * 100 * sign;
            this.settlementEvents.push({ execution, shareQuantity });
        }
    }
}

export function getTrades(
    executions: ExecutionWithBackup[],
    broker: Broker
): { trades: Trade[]; settlements: [Execution, Execution][] } | null {
    if (
        executions.some(
            (e) =>
                !e.symbol ||
                !isValidNumber(e.ts) ||
                !isValidNumber(e.price) ||
                !isValidNumber(e.quantity) ||
                !isValidNumber(e.commission)
        )
    ) {
        return null;
    }

    const runningTrades: { [key: string]: RunningTrade } = {};
    const closedTrades: RunningTrade[] = [];

    // sort by time asc
    executions.sort((a, b) => a.ts - b.ts);

    for (const exec of executions) {
        const isOption = !!exec.optionSymbol;
        const tradeKey = isOption ? `${exec.symbol}O` : `${exec.symbol}S`;
        const runningTrade = runningTrades[tradeKey];

        if (!runningTrade) {
            runningTrades[tradeKey] = new RunningTrade(exec, broker);
        } else {
            runningTrade.addExecution(exec);
            if (runningTrade.isClosed()) {
                closedTrades.push(runningTrade);
                delete runningTrades[tradeKey];
            }
        }
    }

    const openRunningTrades = Object.values(runningTrades);

    const settlementPairs: [Execution, Execution][] = [];

    const allTrades = [...openRunningTrades, ...closedTrades];

    // link all the settlement events (assignments/exercises to their revelant stock trades)
    const tradesWithSettlementEvents = allTrades.filter((t) => t.hasSettlementEvents());
    for (const runningTrade of tradesWithSettlementEvents) {
        const settlementEvents = runningTrade.getSettlementEvents();

        for (const settlementEvent of settlementEvents) {
            const { execution, shareQuantity } = settlementEvent;

            const runningTradeToUpdate = allTrades.find((t) => {
                const trade = t.getTrade();
                if (trade.symbol !== execution.symbol && trade.assetType !== AssetType.STOCK) {
                    return false;
                }
                const exec = trade.executions.find(
                    (e) => e.quantity == shareQuantity && !settlementPairs.some((p) => e == p[0] || e == p[1])
                );
                return !!exec;
            });

            if (!runningTradeToUpdate) {
                throw new Error("Couldn't find matching stock execution for exercise/assignment.");
            }

            const stockExecution = runningTradeToUpdate
                .getTrade()
                .executions.find((e) => e.quantity == shareQuantity && !e.settlementId)!;

            settlementPairs.push([execution, stockExecution]);
        }
    }

    return { trades: allTrades.map((t) => t.getTrade()), settlements: settlementPairs };
}

export function parseDollarAmount(amt: string) {
    amt = amt.replace(',', '');
    if (amt.startsWith('(')) {
        // catch ($1000) format and convert to negative
        amt = amt.replace('(', '-').replace(')', '');
    }
    return roundTo(parseFloat(amt.replace('$', '')), 2);
}

const isValidDateTime = (dateTimeString: string) => {
    const dateTimeRegex =
        /^(\d{4})-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])(?:\s([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?)?$/;
    return dateTimeRegex.test(dateTimeString);
};

const isValidOptionSymbol = (optionSymbol: string) => {
    const optionSymbolRegex =
        /^([A-Z]+)\s+(\d{2}(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)\d{2})\s+(\d+(?:\.\d+)?)\s+([CP])$/;
    return optionSymbolRegex.test(optionSymbol);
};

export const isRequiredField = (field: (typeof TABLE_REQUIRED_FIELDS)[number]) => TABLE_REQUIRED_FIELDS.includes(field);

export const validateField = (field: (typeof TABLE_FIELDS)[number], execution: ManualExecution, val?: any) => {
    const value = val || execution[field];
    if (isRequiredField(field) && (value === undefined || value === null || value === '')) {
        return 'Field is required';
    } else if (field === 'date') {
        const date = value.trim();
        if (!isValidDateTime(date)) {
            return 'Please use YYYY-MM-DD HH:MM:SS format';
        } else if (new Date(date) > new Date()) {
            return 'Future dates are not permitted';
        }
    } else if (value === 0 && field === 'quantity') {
        return `Can't be 0`;
    } else if (field === 'optionSymbol' && value && !isValidOptionSymbol(value)) {
        return `Please use 'AAPL 01JAN25 10 C' format`;
    }
};
