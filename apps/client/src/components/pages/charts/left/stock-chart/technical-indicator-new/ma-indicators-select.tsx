import { indicatorSwitchAtom } from '@optionswatch/client/atom/visualizer/stocks';
import { TWButton, TWCheckbox, TWPopover, TWPopoverContent, TWPopoverTrigger } from '@optionswatch/client/ui';
import { INDICATOR_COLOR_DISPLAY_NAME, TechnicalIndicatorType } from '@optionswatch/common';
import { cva } from 'class-variance-authority';
import { useAtom } from 'jotai';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../../../../../utils/cn';

const MA_INDICATORS = [
    TechnicalIndicatorType.SMA_20,
    TechnicalIndicatorType.SMA_50,
    TechnicalIndicatorType.SMA_150,
    TechnicalIndicatorType.SMA_200
];

export const MaIndicatorsSelect = () => {
    const [selectedIndicator, setSelectedIndicator] = useAtom(indicatorSwitchAtom);

    return (
        <TWPopover>
            <TWPopoverTrigger className="flex items-center cursor-pointer" asChild>
                <TWButton variant="ghost" className="pl-2 pr-1 py-0.5 gap-0.5 relative">
                    <span>MA</span>
                    <ChevronDown className="w-4 h-4" />
                    <span
                        className="absolute top-[4px] right-[3px] bg-palette-white w-1 h-1 shadow-2xs shadow-black rounded-md  transform scale-0 data-enabled:scale-100 transition-transform duration-100"
                        data-enabled={MA_INDICATORS.some((indicator) => selectedIndicator[indicator]) || undefined}
                    />
                </TWButton>
            </TWPopoverTrigger>
            <TWPopoverContent
                className="p-0 overflow-hidden w-32 py-1 rounded-b-none"
                align="start"
                side="top"
                sideOffset={7}
            >
                {MA_INDICATORS.map((indicator) => {
                    const { displayName } = INDICATOR_COLOR_DISPLAY_NAME[indicator];
                    const selected = selectedIndicator[indicator];

                    return (
                        <TWButton
                            key={indicator}
                            variant="ghost"
                            className={cn(
                                'text-xs rounded-none justify-between px-3 py-2.5 hover:bg-gray-700/50 active:bg-gray-700 text-palette-gray-400',
                                selected && 'text-palette-white'
                            )}
                            data-state={selected ? 'selected' : undefined}
                            onClick={(e) => setSelectedIndicator(indicator)}
                        >
                            <div className="flex items-center gap-3">
                                <div
                                    className={cva('w-1.5 h-1.5 rounded-full', {
                                        variants: {
                                            indicator: {
                                                [TechnicalIndicatorType.SMA_20]: 'bg-palette-indicator-ma-20',
                                                [TechnicalIndicatorType.SMA_50]: 'bg-palette-indicator-ma-50',
                                                [TechnicalIndicatorType.SMA_150]: 'bg-palette-indicator-ma-150',
                                                [TechnicalIndicatorType.SMA_200]: 'bg-palette-indicator-ma-200'
                                            } as Record<TechnicalIndicatorType, string>
                                        }
                                    })({
                                        indicator
                                    })}
                                ></div>
                                {displayName}
                            </div>

                            <TWCheckbox checked={selected} />
                        </TWButton>
                    );
                })}
            </TWPopoverContent>
        </TWPopover>
    );
};
