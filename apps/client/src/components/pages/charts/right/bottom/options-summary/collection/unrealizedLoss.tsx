import { optionChartComputedPointsAtom } from '@optionswatch/client/atom/visualizer';
import { roundTo } from '@optionswatch/utils';
import { useAtomValue } from 'jotai';
import { OptionSingleSummaryTemplate } from './template';

export function TotalCommission() {
    const { unrealizedLoss, netCreditOrDebit } = useAtomValue(optionChartComputedPointsAtom) ?? {};
    if (netCreditOrDebit == undefined || unrealizedLoss == undefined) return;
    // const compareValue = netCreditOrDebit > 0 ? netCreditOrDebit - unrealizedLoss : -netCreditOrDebit + unrealizedLoss;
    // const unrealizedLossPercentage = Math.round(Math.abs((unrealizedLoss * 100) / compareValue));
    const stringValue = `$${roundTo(unrealizedLoss, 2)}`;
    const subtitle = 'Total Commission';

    return <OptionSingleSummaryTemplate stringValue={stringValue} subtitle={subtitle} />;
}
