import { optionChartComputedPointsAtom } from '@optionswatch/client/atom/visualizer';
import { roundTo } from '@optionswatch/utils';
import { useAtomValue } from 'jotai';
import { OptionSingleSummaryTemplate } from './template';

export function EstMargin() {
    const estMargin = useAtomValue(optionChartComputedPointsAtom)?.estMargin;
    if (!estMargin) return null;

    const subtitle = 'Est. Margin';
    const stringValue = `$${Math.abs(roundTo(estMargin, 1))}`;
    return <OptionSingleSummaryTemplate stringValue={stringValue} subtitle={subtitle} />;
}
