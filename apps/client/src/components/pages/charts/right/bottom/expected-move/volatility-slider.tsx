import { hydrateVolatilityEAtom, optionLegsAtom, volatilityAtom } from '@optionswatch/client/atom/visualizer';
import { TWButton } from '@optionswatch/client/ui';
import { TWSlider } from '@optionswatch/client/ui/slider';
import { calcAverageIV } from '@optionswatch/utils';
import { useAtom, useAtomValue } from 'jotai';

export function VolatilitySlider() {
    const optionLegs = useAtomValue(optionLegsAtom);
    const [volatility, setVolatility] = useAtom(volatilityAtom);

    useAtomValue(hydrateVolatilityEAtom);

    if (!optionLegs) return null;

    const initialVolatility = calcAverageIV(optionLegs);

    return (
        <div className="group mt-3 group-data-minimized:mt-1 transition-[margin] duration-300 v-flex w-full">
            <div className="flex w-full gap-2">
                <TWSlider
                    value={[volatility]}
                    min={initialVolatility / 10}
                    max={(initialVolatility * 300 - 1) / 100}
                    step={0.01}
                    onValueChange={([v]) => setVolatility(v)}
                />

                <TWButton
                    disabled={volatility === initialVolatility}
                    onClick={() => setVolatility(initialVolatility)}
                    className="-right-12 w-11 h-4 rounded-sm bg-palette-gray-200 text-black text-[10px] disabled:bg-transparent disabled:text-white hover:not-disabled:bg-palette-gray-200/80"
                >
                    RESET
                </TWButton>
            </div>
            <span className="font-rethink-sans text-sm font-semibold text-palette-gray-500 text-center transition-all duration-300 group-data-minimized:-mt-[3px] select-none">
                Volatility: {(volatility * 100).toFixed(2)}%
            </span>
        </div>
    );
}
