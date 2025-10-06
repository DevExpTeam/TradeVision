import { isMobileAtom } from '@optionswatch/client/atom/global';
import OptionSummary from '@optionswatch/client/components/pages/charts/right/bottom/options-summary';
import ExpirationDateSelect from '@optionswatch/client/components/pages/charts/right/top/expiration-select';
import StrategySelect from '@optionswatch/client/components/pages/charts/right/top/strategy-select';
import { useAtomValue } from 'jotai';
import { ExpectedMove } from '../bottom/expected-move';
import OptionsChartNew from '../options-chart';
import { StrikeAxisNew } from '../strike-axis';
import { Dte } from '../top/dte';

export const Options = () => {
    const isMobile = useAtomValue(isMobileAtom);

    return (
        <>
            <StrikeAxisNew />
            <div className="flex flex-col w-[375px]">
                <div className="flex flex-col h-full w-full bg-palette-black rounded-md overflow-hidden relative">
                    {!isMobile && (
                        <div className="flex flex-col p-3 pb-1">
                            <div className="flex gap-4 items-center mb-3 w-full">
                                <StrategySelect />
                                <Dte />
                            </div>
                            <ExpirationDateSelect />
                        </div>
                    )}
                    <div className="flex flex-auto overflow-hidden">
                        <OptionsChartNew />
                        {!isMobile && <OptionSummary />}
                    </div>
                    <ExpectedMove />
                </div>
            </div>
        </>
    );
};
