import { chanceOfProfitAtom } from '@optionswatch/client/atom/visualizer';
import { useAtomValue } from 'jotai';
import { OptionSingleSummaryTemplate } from './template';

export function ChanceOfProfit() {
    const { chanceOfProfitPercent } = useAtomValue(chanceOfProfitAtom) ?? {};
    // const isSubActive = useAtomValue(authSubscribedAtom);

    // If no subscription and single summary is chance of profit, return default
    // if (!isSubActive) {
    //     return (
    //         <>
    //             <Box sx={{ pb: 2 }}>
    //                 <DefaultSingleSummary type={OptionSummaryType.CHANCE_OF_PROFIT} extraPadding />
    //             </Box>
    //         </>
    //     );
    // }

    const stringValue = chanceOfProfitPercent ?? '-';
    const subtitle = 'Chance of Profit';
    return <OptionSingleSummaryTemplate stringValue={stringValue} subtitle={subtitle} />;
}
