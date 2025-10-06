import { optionChartComputedPointsAtom } from '@optionswatch/client/atom/visualizer';
import { roundTo } from '@optionswatch/utils';
import { useAtomValue } from 'jotai';
import { OptionSingleSummaryTemplate } from './template';

export function NetCreditDebit() {
    const netCreditOrDebit = useAtomValue(optionChartComputedPointsAtom)?.netCreditOrDebit ?? 0;
    // If you sell you get -$, if you buy you pay +$
    const subtitle = netCreditOrDebit > 0 ? 'Net Debit' : 'Net Credit';
    const stringValue = `$${Math.abs(roundTo(netCreditOrDebit, 1))}`;
    return <OptionSingleSummaryTemplate stringValue={stringValue} subtitle={subtitle} />;
}
