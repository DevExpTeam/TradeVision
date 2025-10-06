import { daysToExpirationAtom, expiryAtom, optionLegsAtom } from '@optionswatch/client/atom/visualizer';
import { TWButton } from '@optionswatch/client/ui';
import { TWSlider } from '@optionswatch/client/ui/slider';
import { getEasternTimeAfterDays } from '@optionswatch/utils';
import { useAtomValue, useSetAtom } from 'jotai';
import { useEffect, useState } from 'react';

export function DateSlider() {
    const maxExpiry = useAtomValue(daysToExpirationAtom) ?? 0;

    const optionLegs = useAtomValue(optionLegsAtom);

    const setExpiry = useSetAtom(expiryAtom);

    const handleSliderChange = (newValue: number) => {
        setExpiry(newValue);
        setValue(newValue);
    };
    const [value, setValue] = useState(maxExpiry);

    useEffect(() => {
        setValue(maxExpiry);
    }, [maxExpiry]);

    const dateTime = getEasternTimeAfterDays(value);
    const date = dateTime.split(' ').slice(1, 3).join(' ');
    const time = dateTime.split(' ').at(-1);

    if (!optionLegs) return null;

    return (
        <div className="group mt-1 v-flex w-full">
            <div className="flex w-full gap-2">
                <TWSlider
                    value={[value]}
                    min={0}
                    max={maxExpiry}
                    step={0.001}
                    onValueChange={([v]) => handleSliderChange(v)}
                />

                <TWButton
                    disabled={value === maxExpiry}
                    onClick={() => handleSliderChange(maxExpiry)}
                    className="-right-12 w-11 h-4 rounded-sm bg-palette-gray-200 text-black text-[10px] disabled:bg-transparent disabled:text-white hover:not-disabled:bg-palette-gray-200/80"
                >
                    RESET
                </TWButton>
            </div>
            <span className="font-rethink-sans text-sm font-semibold text-palette-gray-500 text-center transition-all duration-300 select-none">
                {date} {time} ({(maxExpiry - value).toFixed(0)}DTE)
            </span>
        </div>
    );
}
