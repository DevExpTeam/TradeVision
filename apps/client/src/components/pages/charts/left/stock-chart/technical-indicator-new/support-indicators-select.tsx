import { _indicatorSwitchAtom } from '@optionswatch/client/atom/visualizer/stocks';
import { cn } from '../../../../../../utils/cn';
import {
    TWButton,
    TWCheckbox,
    TWPopover,
    TWPopoverContent,
    TWPopoverTrigger,
    TWTooltip,
    TWTooltipContent,
    TWTooltipTrigger
} from '@optionswatch/client/ui';
import { INDICATOR_COLOR_DISPLAY_NAME, TechnicalIndicatorType } from '@optionswatch/common';
import { useAtom, useAtomValue } from 'jotai';
import { ChevronDown } from 'lucide-react';
import { useEffect } from 'react';
import { gexQAtom } from '../../../../../../atom/visualizer/shared/data';

const SUPPORT_INDICATORS = [TechnicalIndicatorType.GEX, TechnicalIndicatorType.SUPPORT_HISTORY];

export const INDICATOR_DISABLED_TOOLTIP: {
    [key in TechnicalIndicatorType]?: string;
} = {
    [TechnicalIndicatorType.GEX]: 'Insufficient Market Maker Positions (100K OI needed)'
};

export const SupportIndicatorsSelect = () => {
    const gex = useAtomValue(gexQAtom);

    const [selectedIndicators, setSelectedIndicators] = useAtom(_indicatorSwitchAtom);

    // const disabled = gex.data?.putWall === undefined || gex.data?.putWall === undefined;
    const disabled = false;

    const tooltipTitle = INDICATOR_DISABLED_TOOLTIP[TechnicalIndicatorType.GEX];

    useEffect(() => {
        if (gex.status !== 'pending' && disabled) {
            setSelectedIndicators({
                ...selectedIndicators,
                [TechnicalIndicatorType.SUPPORT_HISTORY]: false,
                [TechnicalIndicatorType.GEX]: false
            });
        }
    }, [disabled, gex.status]);

    return (
        <TWPopover>
            <TWTooltip>
                <TWPopoverTrigger className="flex items-center cursor-pointer" asChild>
                    <TWTooltipTrigger asChild>
                        <TWButton
                            variant="ghost"
                            className="pl-1.5 pr-1 py-0.5 gap-0.5 relative data-disabled:cursor-default data-disabled:text-gray-500 hover:data-disabled:bg-transparent"
                            data-disabled={disabled || undefined}
                        >
                            <span>Support</span>
                            <ChevronDown className="w-4 h-4 stroke-3" />
                            <span
                                className="absolute top-[4px] right-[3px] bg-palette-white w-1 h-1 shadow-2xs shadow-black rounded-md  transform scale-0 data-enabled:scale-100 transition-transform duration-100"
                                data-enabled={
                                    (!disabled &&
                                        SUPPORT_INDICATORS.some((indicator) => selectedIndicators[indicator])) ||
                                    undefined
                                }
                            />
                        </TWButton>
                    </TWTooltipTrigger>
                </TWPopoverTrigger>
                {disabled && (
                    <TWTooltipContent side="top" sideOffset={14} className="py-3 text-2xs font-medium">
                        {tooltipTitle}
                    </TWTooltipContent>
                )}
            </TWTooltip>
            <TWPopoverContent
                className="p-0 overflow-hidden w-32 py-1 rounded-b-none data-disabled:hidden"
                align="start"
                side="top"
                sideOffset={7}
                data-disabled={disabled || undefined}
            >
                {SUPPORT_INDICATORS.map((indicator) => {
                    const { displayName } = INDICATOR_COLOR_DISPLAY_NAME[indicator];
                    const selected = selectedIndicators[indicator];

                    return (
                        <TWButton
                            key={indicator}
                            variant="ghost"
                            className={cn(
                                'text-xs rounded-none justify-between px-3 py-2.5 hover:bg-gray-700/50 active:bg-gray-700 text-palette-gray-400',
                                selected && 'text-palette-white'
                            )}
                            data-state={selected ? 'selected' : undefined}
                            onClick={(e) =>
                                setSelectedIndicators({
                                    ...selectedIndicators,
                                    [indicator]: !selected,
                                    ...(indicator === TechnicalIndicatorType.GEX && !selected
                                        ? {
                                              [TechnicalIndicatorType.SUPPORT_HISTORY]: false
                                          }
                                        : indicator === TechnicalIndicatorType.SUPPORT_HISTORY && !selected
                                        ? {
                                              [TechnicalIndicatorType.GEX]: false
                                          }
                                        : {})
                                })
                            }
                        >
                            {indicator === TechnicalIndicatorType.SUPPORT_HISTORY ? 'History' : displayName}
                            <TWCheckbox checked={selected} />
                        </TWButton>
                    );
                })}
            </TWPopoverContent>
        </TWPopover>
    );
};
