import {
    optionChartComputedPointsAtom,
    optionStrategyAtom,
    percentageCalculationFunctionAtom
} from '@optionswatch/client/atom/visualizer';
import { OptionStrategy } from '@optionswatch/common';
import { roundTo } from '@optionswatch/utils';
import { useAtomValue } from 'jotai';
import { OptionSingleSummaryTemplate } from './template';

const ROUND_INT_THRESHOLD = 5000;

export function MaxProfit() {
    const strategy = useAtomValue(optionStrategyAtom);
    const { maxProfit, maxLoss } = useAtomValue(optionChartComputedPointsAtom) ?? {};
    const getPercentage = useAtomValue(percentageCalculationFunctionAtom);

    let stringValue = '$0';
    let subtitle = 'Max Profit';
    let direction: 'up' | 'down' | 'neutral' = 'neutral';

    if (maxProfit && maxLoss) {
        if (strategy && [OptionStrategy.LONG_CALL, OptionStrategy.LONG_STRANGLE].includes(strategy)) {
            subtitle = 'Max Profit';
            stringValue = 'Infinity';
            direction = 'up';
        } else {
            const maxRisk = getPercentage(maxProfit);
            // const maxRisk = getMaxRiskPercent({ maxProfit, maxLoss, estMargin });
            // Max Profit becomes Min Loss when maxProfit is negative
            if (maxProfit < 0) {
                subtitle = 'Min Loss';
                direction = 'down';
            } else if (maxProfit === 0) {
                subtitle = 'Max Profit';
                direction = 'neutral';
            } else {
                subtitle = 'Max Profit';
                direction = 'up';
            }
            const sign = maxProfit >= 0 ? '' : '-';
            const maxProfitRounded = Math.abs(roundTo(maxProfit, 1, ROUND_INT_THRESHOLD));
            if (!maxRisk) {
                stringValue = `${sign}$${maxProfitRounded}`;
            } else {
                stringValue = `${sign}$${maxProfitRounded} \n (${sign}${maxRisk.toFixed(0)}%)`;
            }
        }
    }

    return <OptionSingleSummaryTemplate stringValue={stringValue} subtitle={subtitle} direction={direction} />;
}
