import React, { FC, RefObject } from 'react';

import { PredefinedFiltersTab, tabsConfig } from '../config';
import { EarningsAlertType, Tabs } from '@optionswatch/common';
import { MarketStatus } from '@optionswatch/client/components/common/market-status';

import { TableSelector } from '@optionswatch/client/components/common/table-selector';
import {
    TWSelect,
    TWSelectContent,
    TWSelectItem,
    TWSelectItemText,
    TWSelectTrigger,
    TWTooltip,
    TWTooltipContent,
    TWTooltipTrigger
} from '@optionswatch/client/ui';
import { cn } from '@optionswatch/client/utils/cn';
import { ChevronDown, CircleDollarSign } from 'lucide-react';

interface IProps {
    selectedTab: PredefinedFiltersTab['id'] | null;
    onTabClick: (id: Tabs) => void;
    excludeEarnings: EarningsAlertType;
    excludeEtf: boolean;
    toggleEarningAlerts: (type: EarningsAlertType) => void;
    toggleEtf: (value: 'Exclude' | 'Include') => void;
    marketOpen: boolean;
    tickerInputRef: RefObject<HTMLElement | null>;
}

export const TopBar: FC<IProps> = ({
    selectedTab,
    onTabClick,
    excludeEarnings,
    toggleEarningAlerts,
    toggleEtf,
    marketOpen,
    excludeEtf
}) => {
    return (
        <div className="flex items-center p-4 w-full h-20 gap-3 max-[1120px]:v-flex max-[1120px]:items-start max-[1120px]:gap-4 max-[1120px]:p-0 max-[1120px]:pt-4 max-[1120px]:h-[unset] max-[1120px]:[&>.table-selector.full-width]:min-w-full max-[1120px]:[&>.table-selector.full-width]:flex max-[1120px]:[&>.table-selector.full-width]:!py-2.5 max-[1120px]:[&>.table-selector.full-width]:!pr-3 max-[1120px]:[&>.table-selector.full-width]:!pl-4">
            <div className="flex items-center gap-3 w-full max-[1120px]:p-4">
                <TableSelector table="Dark Pool Trades" />
                <MarketStatus marketOpen={marketOpen} />
            </div>

            <div className="flex items-center justify-end gap-4 min-w-[270px] ml-auto max-[1120px]:ml-0 max-[1120px]:p-4 max-[1120px]:pt-0 max-mobile:w-full max-mobile:justify-between max-mobile:border-t max-mobile:border-[#292B32] max-mobile:py-1.5 max-mobile:px-4 max-mobile:overflow-x-auto">
                <div className="flex items-center gap-1.5 min-w-[380px] relative after:content-[''] after:absolute after:right-[-8px] after:h-5 after:w-[1px] after:bg-[#292B32] max-mobile:p-0 max-mobile:m-0 max-mobile:max-w-full max-mobile:min-w-[unset] max-mobile:after:hidden">
                    {tabsConfig.map(({ id, label, tooltipText }) => (
                        <TWTooltip key={id}>
                            <TWTooltipTrigger>
                                <div
                                    className="flex items-center py-2.5 px-3 cursor-pointer hover-transition rounded-lg whitespace-nowrap bg-gray-900"
                                    onClick={() => onTabClick(id)}
                                >
                                    <p
                                        className={cn(
                                            'text-xs/4 hover-transition font-semibold text-gray-500 hover:text-white',
                                            id === selectedTab && 'text-white'
                                        )}
                                    >
                                        {label}
                                    </p>
                                </div>
                            </TWTooltipTrigger>
                            <TWTooltipContent side="bottom" className="max-w-[350px]">
                                <p className="text-xs">{tooltipText}</p>
                            </TWTooltipContent>
                        </TWTooltip>
                    ))}
                </div>
                <TWSelect value={excludeEarnings} onValueChange={toggleEarningAlerts}>
                    <TWSelectTrigger className="group flex gap-2 items-center justify-center cursor-pointer hover-transition py-2 px-2.5 relative rounded-lg bg-gray-900  hover:opacity-80 data-[state=open]:[&>svg.chevron]:rotate-180">
                        <CircleDollarSign size={16} className="stroke-gray-500 " />
                        <p className="text-xs text-gray-500 font-semibold whitespace-nowrap">Earnings</p>
                        <ChevronDown size={16} className="chevron stroke-gray-500" />
                    </TWSelectTrigger>
                    <TWSelectContent className="bg-gray-900" useMobileFullscreen>
                        <p className="text-xs text-gray-500 my-2 px-1.5">Tickers with earnings in 30 days</p>
                        {[
                            { label: 'Include', value: 'include' },
                            { label: 'Exclude', value: 'exclude' }
                        ].map((option) => (
                            <TWSelectItem
                                key={option.value}
                                value={option.label}
                                className="flex items-center gap-2 hover-transition cursor-pointer hover:opacity-80"
                            >
                                <TWSelectItemText>{option.label}</TWSelectItemText>
                            </TWSelectItem>
                        ))}
                    </TWSelectContent>
                </TWSelect>

                <TWSelect value={excludeEtf ? 'Exclude' : 'Include'} onValueChange={toggleEtf}>
                    <TWSelectTrigger className="group flex gap-2 items-center justify-center cursor-pointer hover-transition py-2 px-2.5 relative rounded-lg bg-gray-900  hover:opacity-80 data-[state=open]:[&>svg.chevron]:rotate-180">
                        <p className="text-xs text-gray-500 font-semibold whitespace-nowrap">Main Index</p>
                        <ChevronDown size={16} className="chevron stroke-gray-500" />
                    </TWSelectTrigger>
                    <TWSelectContent className="bg-gray-900 mr-[var(--desktopTabbarWidth)]" useMobileFullscreen>
                        <p className="text-xs text-gray-500 my-2 px-1.5">SPY / SPX / VIX / QQQ / IWM</p>
                        {[
                            { label: 'Include', value: 'false' },
                            { label: 'Exclude', value: 'true' }
                        ].map((option) => (
                            <TWSelectItem
                                key={option.value}
                                value={option.label}
                                className="flex items-center gap-2 hover-transition cursor-pointer hover:opacity-80"
                            >
                                <TWSelectItemText>{option.label}</TWSelectItemText>
                            </TWSelectItem>
                        ))}
                    </TWSelectContent>
                </TWSelect>
            </div>
        </div>
    );
};
