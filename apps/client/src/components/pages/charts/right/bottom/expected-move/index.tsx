import { hydrateExpiryEAtom, optionChartDrawerOpenAtom, optionLegsAtom } from '@optionswatch/client/atom/visualizer';
import { TWButton } from '@optionswatch/client/ui';
import { useAtom, useAtomValue } from 'jotai';
import { ChevronDown } from 'lucide-react';
import { DateSlider } from './date-slider';
import { OptionChartSettingsModal } from './settings-modal';
import { VolatilitySlider } from './volatility-slider';

export const ExpectedMove = () => {
    const optionLegs = useAtomValue(optionLegsAtom);
    useAtomValue(hydrateExpiryEAtom);

    const [drawerOpen, setDrawerOpen] = useAtom(optionChartDrawerOpenAtom);

    if (!optionLegs) return null;

    return (
        <>
            <div
                className="group absolute bottom-0 bg-palette-black font-medium flex w-full text-2xs items-center text-palette-gray-500 border-t border-palette-gray-700 h-[90px] transition-all duration-300 data-minimized:bottom-[-51px]"
                data-minimized={!drawerOpen || undefined}
            >
                <TWButton
                    variant="ghost"
                    className="flex justify-center items-center absolute -top-3 left-[160px] bg-palette-gray-800 z-10 p-0 text-palette-gray-500 rounded-xl w-5 h-5 duration-100"
                    onClick={() => setDrawerOpen(!drawerOpen)}
                >
                    <ChevronDown className="w-4 h-4 stroke-3 transition-transform group-data-minimized:rotate-180 duration-300" />
                </TWButton>
                <div className="flex flex-col h-full w-full ml-3">
                    <VolatilitySlider />
                    <DateSlider />
                </div>
                <OptionChartSettingsModal />
            </div>
        </>
    );
};
