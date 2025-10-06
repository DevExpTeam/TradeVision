import { Execution } from '@optionswatch/common';
import { getOptionSymbol, isCallExecution } from '@optionswatch/utils';
import { ExecutionRecord } from './columns';

function groupByTime(executions: ExecutionRecord[]): ExecutionRecord[][] {
    const execMap: { [key: string]: ExecutionRecord[] } = {};
    for (const exec of executions) {
        if (execMap[exec.ts] == undefined) {
            execMap[exec.ts] = [];
        }
        execMap[exec.ts].push(exec);
    }
    return Object.values(execMap).toSorted((a, b) => a[0].ts - b[0].ts);
}

function isCall(exec: Execution) {
    return isCallExecution(exec);
}

function isPut(exec: Execution) {
    return !isCallExecution(exec);
}

function isBuy(exec: Execution) {
    return exec.quantity > 0;
}

function isSell(exec: Execution) {
    return exec.quantity < 0;
}

function getStrike(exec: Execution) {
    if (!exec.optionSymbol) {
        return null;
    }
    return parseFloat(exec.optionSymbol.split(' ')[2]);
}

function getExpiration(exec: Execution) {
    if (!exec.optionSymbol) {
        return null;
    }
    return exec.optionSymbol.split(' ')[1];
}

function isBullStrategy(executions: Execution[], sideChecker: (execution: Execution) => boolean) {
    const executionsOnSide = executions.filter((execution) => sideChecker(execution));
    if (executionsOnSide.length < 2) {
        return false;
    }
    const sorted = executionsOnSide.sort((a, b) => getStrike(a)! - getStrike(b)!);

    if (isBuy(sorted[0]) && isSell(sorted[1])) {
        return [sorted[0], sorted[1]];
    }
}

function isBearStrategy(executions: Execution[], sideChecker: (execution: Execution) => boolean) {
    const executionsOnSide = executions.filter((execution) => sideChecker(execution));
    if (executionsOnSide.length < 2) {
        return false;
    }
    const sorted = executionsOnSide.sort((a, b) => getStrike(a)! - getStrike(b)!);

    if (isSell(sorted[0]) && isBuy(sorted[1])) {
        return [sorted[0], sorted[1]];
    }
}

function isBullCall(executions: Execution[]) {
    return isBullStrategy(executions, isCall);
}

function isBullPut(executions: Execution[]) {
    return isBullStrategy(executions, isPut);
}

function isBearCall(executions: Execution[]) {
    return isBearStrategy(executions, isCall);
}

function isBearPut(executions: Execution[]) {
    return isBearStrategy(executions, isPut);
}

function isStraddleStrategy(executions: Execution[], actionChecker: (execution: Execution) => boolean) {
    const callsAndPuts: Execution[] = [];

    let [numCalls, numPuts] = [0, 0];
    for (const exec of executions) {
        if (isCall(exec)) {
            callsAndPuts.push(exec);
            numCalls += 1;
        } else if (isPut(exec)) {
            callsAndPuts.push(exec);
            numPuts += 1;
        }
    }

    if (numCalls == 0 || numPuts == 0) {
        return false;
    }

    for (let i = 0; i < callsAndPuts.length; i++) {
        for (let j = i + 1; j < callsAndPuts.length; j++) {
            if (
                getExpiration(callsAndPuts[i]) === getExpiration(callsAndPuts[j]) &&
                getStrike(callsAndPuts[i]) === getStrike(callsAndPuts[j]) &&
                actionChecker(callsAndPuts[i]) &&
                actionChecker(callsAndPuts[j]) &&
                callsAndPuts[i].optionSymbol?.at(-1) !== callsAndPuts[j].optionSymbol?.at(-1)
            ) {
                return [callsAndPuts[i], callsAndPuts[j]];
            }
        }
    }

    return false;
}

function isShortStraddle(executions: Execution[]) {
    return isStraddleStrategy(executions, isSell);
}

function isLongStraddle(executions: Execution[]) {
    return isStraddleStrategy(executions, isBuy);
}

function isStrangleStrategy(executions: Execution[], actionChecker: (execution: Execution) => boolean) {
    const callsAndPuts: Execution[] = [];

    let [numCalls, numPuts] = [0, 0];
    for (const exec of executions) {
        if (isCall(exec)) {
            callsAndPuts.push(exec);
            numCalls += 1;
        } else if (isPut(exec)) {
            callsAndPuts.push(exec);
            numPuts += 1;
        }
    }
    if (numCalls == 0 || numPuts == 0) {
        return false;
    }

    // get all pairs of calls and puts with different expirations, and check if they match the long straddle criteria
    for (let i = 0; i < callsAndPuts.length; i++) {
        for (let j = i + 1; j < callsAndPuts.length; j++) {
            if (
                getExpiration(callsAndPuts[i]) === getExpiration(callsAndPuts[j]) &&
                getStrike(callsAndPuts[i]) !== getStrike(callsAndPuts[j])
            ) {
                const [lowest, highest] =
                    getStrike(callsAndPuts[i])! < getStrike(callsAndPuts[j])!
                        ? [callsAndPuts[i], callsAndPuts[j]]
                        : [callsAndPuts[j], callsAndPuts[i]];

                if (actionChecker(lowest) && actionChecker(highest)) {
                    return [lowest, highest];
                }
            }
        }
    }
    return false;
}

function isShortStrangle(executions: Execution[]) {
    return isStrangleStrategy(executions, isSell);
}

function isLongStrangle(executions: Execution[]) {
    return isStrangleStrategy(executions, isBuy);
}
function isIronCondor(executions: Execution[]) {
    if (executions.length != 4) return;
    // check there are 2 calls and 2 puts
    const numCalls = executions.reduce((count, current) => (isCall(current) ? count + 1 : count), 0);
    if (numCalls != 2) {
        return false;
    }
    const calls = executions.filter((row) => isCall(row));
    const puts = executions.filter((row) => isPut(row));

    if (getStrike(calls[0]) == getStrike(calls[1]) || getStrike(puts[0]) == getStrike(puts[1])) {
        return false;
    }
    const [lowCall, highCall] =
        getStrike(calls[0])! < getStrike(calls[1])! ? [calls[0], calls[1]] : [calls[1], calls[0]];

    const [lowPut, highPut] = getStrike(puts[0])! < getStrike(puts[1])! ? [puts[0], puts[1]] : [puts[1], puts[0]];

    // check highest put is smaller than the lowest call
    if (getStrike(highPut)! > getStrike(lowCall)!) {
        return false;
    }
    if (isSell(highPut) && isBuy(lowPut) && isSell(lowCall) && isBuy(highCall)) {
        return [highPut, lowPut, lowCall, highCall];
    }
}

function isLongCall(executions: Execution[]) {
    const result = executions.filter((exec) => isCall(exec) && isBuy(exec));
    return result.length == 0 ? false : result;
}

function isShortCall(executions: Execution[]) {
    const result = executions.filter((exec) => isCall(exec) && isSell(exec));
    return result.length == 0 ? false : result;
}

function isLongPut(executions: Execution[]) {
    const result = executions.filter((exec) => isPut(exec) && isBuy(exec));
    return result.length == 0 ? false : result;
}

function isShortPut(executions: Execution[]) {
    const result = executions.filter((exec) => isPut(exec) && isSell(exec));
    return result.length == 0 ? false : result;
}

const strategyMap = {
    // we need to check strategies with the most amount of legs first
    'Iron Condor': isIronCondor,
    'Long Strangle': isLongStrangle,
    'Short Strangle': isShortStrangle,
    'Long Straddle': isLongStraddle,
    'Short Straddle': isShortStraddle,
    'Bull Call': isBullCall,
    'Bull Put': isBullPut,
    'Bear Call': isBearCall,
    'Bear Put': isBearPut,
    'Long Call': isLongCall,
    'Short Call': isShortCall,
    'Long Put': isLongPut,
    'Short Put': isShortPut
};

export function setStrategies(records: ExecutionRecord[]) {
    const optionExecutions = records.filter((exec) => !!getOptionSymbol(exec as Execution));

    // ignore custom strategies, they are already grouped by the user
    const execsWithCustomStrategy = optionExecutions.filter((exec) => !!exec.customStrategyId);
    for (const exec of execsWithCustomStrategy) {
        exec.strategy = exec.customStrategyId;
    }

    const execsToGroup = optionExecutions.filter((exec) => !exec.customStrategyId);
    const groups = groupByTime(execsToGroup);
    const usedContracts = new Set<string>();
    const strategiesUsedTally = new Map<string, number>();
    for (const group of groups) {
        for (const [name, func] of Object.entries(strategyMap)) {
            const result = func(group as Execution[]) as ExecutionRecord[];
            if (!result) continue;
            if (result.some((exec) => usedContracts.has(getOptionSymbol(exec)!))) continue;
            if (!strategiesUsedTally.has(name)) {
                strategiesUsedTally.set(name, 0);
            }
            strategiesUsedTally.set(name, strategiesUsedTally.get(name)! + 1);

            for (const exec of result) {
                const potentialClosingLegs = execsToGroup.filter(
                    (execution) => getOptionSymbol(execution) === getOptionSymbol(exec)
                );
                let positionTally = exec.quantity;
                for (const closingLeg of potentialClosingLegs) {
                    if (exec == closingLeg) continue;
                    positionTally += closingLeg.quantity;
                    closingLeg.strategy = `${name} ${strategiesUsedTally.get(name)}`;
                    if (positionTally == 0) {
                        break;
                    }
                }

                exec.strategy = `${name} ${strategiesUsedTally.get(name)}`;
                usedContracts.add(getOptionSymbol(exec as Execution)!);
            }
            // return;
        }
    }
    return records;
}
