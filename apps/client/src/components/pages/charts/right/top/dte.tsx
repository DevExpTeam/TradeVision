import { daysToExpirationAtom } from '@optionswatch/client/atom/visualizer';
import { roundTo } from '@optionswatch/utils';
import { useAtomValue } from 'jotai';

export function Dte() {
    const daysToExpiration = useAtomValue(daysToExpirationAtom);
    if (!daysToExpiration) return null;

    return (
        <div className="flex gap-1 items-center text-xs">
            <span className="text-palette-gray-500">Exp.</span>
            <span className="font-semibold">
                {daysToExpiration && daysToExpiration < 5
                    ? roundTo(daysToExpiration, 1)
                    : Math.ceil(daysToExpiration ?? -1)}{' '}
                days
            </span>
        </div>
    );
}
