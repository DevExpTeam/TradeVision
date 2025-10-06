import { Execution } from '@optionswatch/common';

/**
 *   this assumes all splits and tickers are under the SAME TICKER.
 */
export function applySplitsToExecutions(
    splits: { execution_date: string; split_to: number; split_from: number }[],
    executions: Execution[]
) {
    for (const split of splits) {
        const dateTo = split.execution_date;
        const timestampTo = new Date(dateTo).getTime() / 1000;
        const splitRatio = split.split_to / split.split_from;
        const executionsToAdjust = executions.filter((exec) => exec.ts < timestampTo);

        for (const exec of executionsToAdjust) {
            if (exec.optionSymbol) {
                const [underlying, exp, strike, clp] = exec.optionSymbol.split(' ');
                const newStrike = parseFloat(strike) / splitRatio;
                exec.optionSymbol = `${underlying} ${exp} ${newStrike} ${clp}`;
            }
            exec.quantity = exec.quantity * splitRatio;
        }
    }
}
