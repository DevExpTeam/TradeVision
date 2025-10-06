import {
    optionChartComputedPointsAtom,
    optionStrategyAtom,
    percentageCalculationFunctionAtom
} from '@optionswatch/client/atom/visualizer';
import { OptionStrategy } from '@optionswatch/common';
import { roundTo } from '@optionswatch/utils';
import { useAtomValue } from 'jotai';
import isNil from 'lodash/isNil';
import { OptionSingleSummaryTemplate } from './template';

const ROUND_INT_THRESHOLD = 5000;

export function MaxLoss() {
    const strategy = useAtomValue(optionStrategyAtom);
    const { maxProfit, maxLoss } = useAtomValue(optionChartComputedPointsAtom) ?? {};
    const getPercentage = useAtomValue(percentageCalculationFunctionAtom);
    let stringValue = '$0';
    let subtitle = 'Max Loss';
    let direction: 'up' | 'down' | 'neutral' = 'neutral';

    if (!isNil(maxProfit) && !isNil(maxLoss)) {
        if (strategy && [OptionStrategy.SHORT_CALL, OptionStrategy.SHORT_STRANGLE].includes(strategy)) {
            subtitle = 'Max Loss';
            stringValue = 'Infinity';
            direction = 'down';
        } else {
            // Max Loss becomes Min Profit when maxLoss is negative
            if (maxLoss > 0) {
                subtitle = 'Min Profit';
                direction = 'up';
            } else if (maxLoss === 0) {
                subtitle = 'Max Loss';
                direction = 'neutral';
            } else {
                subtitle = 'Max Loss';
                direction = 'down';
            }
            const sign = maxLoss >= 0 ? '' : '-';
            // if maxLoss == 0, then maxRisk is undefined
            const maxLossRounded = Math.abs(roundTo(maxLoss, 1, ROUND_INT_THRESHOLD));

            const percent = getPercentage(maxLoss);
            stringValue =
                strategy === OptionStrategy.LONG_STRANGLE
                    ? `${sign}$${maxLossRounded}`
                    : `${sign}$${maxLossRounded} \n (${percent.toFixed(0)}%)`;
        }
    }

    return <OptionSingleSummaryTemplate stringValue={stringValue} subtitle={subtitle} direction={direction} />;
}
