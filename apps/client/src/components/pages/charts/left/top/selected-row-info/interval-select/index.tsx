import { intervalAtom } from '@optionswatch/client/atom/visualizer';
import {
    TWButton,
    TWSelect,
    TWSelectContent,
    TWSelectItem,
    TWSelectItemText,
    TWSelectTrigger
} from '@optionswatch/client/ui';
import { StockChartInterval } from '@optionswatch/common';
import { useAtom } from 'jotai';

export function IntervalSelect() {
    const [interval, setInterval] = useAtom(intervalAtom);

    return (
        <TWSelect value={interval} onValueChange={setInterval}>
            <TWSelectTrigger asChild>
                <TWButton
                    variant="ghost"
                    className="w-6 h-6 p-0 text-xs text-palette-gray-500 bg-palette-gray-700 rounded-sm active:bg-white/15"
                >
                    {interval}
                </TWButton>
            </TWSelectTrigger>

            <TWSelectContent className="min-w-20">
                {Object.values(StockChartInterval).map((value) => (
                    <TWSelectItem key={value} value={value} className="data-[state=checked]:bg-gray-700">
                        <TWSelectItemText>{value}</TWSelectItemText>
                    </TWSelectItem>
                ))}
            </TWSelectContent>
        </TWSelect>
    );
}
