import { Broker, Execution, Trade } from '@optionswatch/common';
import _ from 'lodash';

function count<T extends keyof any>(obj: Array<Record<T, number>>, key: T) {
    return obj.reduce((curr, row) => curr + row[key], 0);
}

// all contracts must be the same exp, strike, type
export function calculatePNL(contracts: Execution[], lastPrice: number) {
    const openingContracts = contracts.filter((row) => Math.sign(row.quantity) == Math.sign(contracts[0].quantity));
    const closingContracts = contracts.filter((row) => !openingContracts.includes(row));
    const openingQuantity = count(openingContracts, 'quantity');
    const totalOpenPrice = count(openingContracts, 'price') - count(openingContracts, 'commission');
    const avgOpenPrice = totalOpenPrice / openingQuantity;
    const totalClosePrice = count(closingContracts, 'price') - count(closingContracts, 'commission');
    const closedQty = -count(closingContracts, 'quantity');
    const position = count(contracts, 'quantity');

    const realizedPNL = totalClosePrice + closedQty * avgOpenPrice;
    const unrealizedPNL = avgOpenPrice * position + lastPrice * position;
    return [realizedPNL, unrealizedPNL];
}

export function calculateTradePNL(trade: Trade, lastPrices?: { [key: string]: { lastPrice?: number } }) {
    const groups = _.values(_.groupBy(trade.executions, (row) => getOptionSymbol(row) ?? row.symbol));
    return groups.reduce(
        (curr, row) => {
            const isOption = !!row[0].optionSymbol;
            const contractSymbol = getOptionSymbol(row[0]) ?? row[0].symbol;
            const lastPrice = lastPrices ? lastPrices[contractSymbol]?.lastPrice : 0;
            const [realized, unrealized] = calculatePNL(row, lastPrice ? lastPrice * (isOption ? 100 : 1) : 0);
            return [curr[0] + realized, curr[1] + unrealized];
        },
        [0, 0]
    );
}

export function calculateCostBasis(executions: Execution[]) {
    const groups = _.values(_.groupBy(executions, (row) => getOptionSymbol(row) ?? row.symbol));

    // logic to exclude exercise/assign stock executions from options trades
    const containsOptions = groups.some((group) => !!group[0].optionSymbol);
    if (containsOptions) {
        const stockGroup = groups.find((group) => !group[0].optionSymbol);
        if (stockGroup) {
            groups.splice(groups.indexOf(stockGroup), 1);
        }
    }

    return groups.reduce((curr, group) => {
        const firstRow = group.reduce((curr, row) => (row.ts < curr.ts ? row : curr), group[0]);
        return (
            curr +
            group
                .filter((row) => Math.sign(firstRow.quantity) == Math.sign(row.quantity))
                .reduce((curr, row) => curr + row.price - row.commission, 0)
        );
    }, 0);
}

export function calculateVolume(executions: Execution[]) {
    const groups = _.values(_.groupBy(executions, (row) => getOptionSymbol(row) ?? row.symbol));

    // logic to exclude exercise/assign stock executions from options trades
    const containsOptions = groups.some((group) => !!group[0].optionSymbol);
    if (containsOptions) {
        const stockGroup = groups.find((group) => !group[0].optionSymbol);
        if (stockGroup) {
            groups.splice(groups.indexOf(stockGroup), 1);
        }
    }

    return groups.reduce((curr, group) => {
        const firstRow = group.reduce((curr, row) => (row.ts < curr.ts ? row : curr), group[0]);
        return (
            curr +
            group
                .filter((row) => Math.sign(firstRow.quantity) == Math.sign(row.quantity))
                .reduce((curr, row) => curr + row.quantity, 0)
        );
    }, 0);
}

export function isOptionTrade(trade: Trade | undefined | null): boolean {
    return !!trade && trade.executions && trade.executions.length > 0 && !!trade.executions[0].optionSymbol;
}

// is exercise or assignment
export function isExerciseOrAssign(execution: Execution): boolean {
    return !!execution.optionSymbol?.endsWith('(Exercise)') || !!execution.optionSymbol?.endsWith('(Assignment)');
}

// returns the option symbol without the (Exercise/Assign) suffix
export function getOptionSymbol(execution: Execution): string | undefined {
    if (execution.optionSymbol?.endsWith(')')) {
        return execution.optionSymbol?.replace(' (Exercise)', '').replace(' (Assignment)', '');
    }
    return execution.optionSymbol;
}

export function isCallExecution(execution: Execution): boolean {
    return !!execution.optionSymbol && execution.optionSymbol.split(' ')[3] == 'C';
}

export function brokerLacksTimeInformation(broker: Broker) {
    switch (broker) {
        case Broker.SCHWAB:
        case Broker.FIDELITY:
        case Broker.ROBINHOOD:
        case Broker.ETRADE:
            return true;
        default:
            return false;
    }
}
