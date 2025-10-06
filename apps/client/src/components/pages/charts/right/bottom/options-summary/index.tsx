import { optionChartDrawerOpenAtom, optionChartReadyAtom } from '@optionswatch/client/atom/visualizer';
import { useAtomValue } from 'jotai';
import { BreakEven, ChanceOfProfit, EstMargin, MaxLoss, MaxProfit, NetCreditDebit } from './collection';
import { TotalCommission } from './collection/unrealizedLoss';

function OptionSummary() {
    const isReady = useAtomValue(optionChartReadyAtom);
    const drawerOpen = useAtomValue(optionChartDrawerOpenAtom);

    if (!isReady) {
        return null;
    }

    return (
        <div
            className="flex flex-col w-[80px] overflow-auto flex-none my-auto h-full justify-start gap-8 transition-[padding] duration-300 pb-[30px] px-2 data-minimized:pb-[90px]"
            data-minimized={drawerOpen || undefined}
        >
            <NetCreditDebit />
            <EstMargin />
            <MaxProfit />
            <MaxLoss />
            <BreakEven />
            <ChanceOfProfit />
            <TotalCommission />
        </div>
    );
}

export default OptionSummary;
