import { tickerNameListAggAtom } from '@optionswatch/client/atom/screener';
import { localTickerAtom, screenerRowAtom } from '@optionswatch/client/atom/visualizer';
import { visualizerHoveredAtom } from '@optionswatch/client/atom/visualizer/common/effect/base';
import { useKeyHandler } from '@optionswatch/client/hooks/hotkey';
import {
    InputWithAutoComplete,
    TWButton,
    TWTooltip,
    TWTooltipContent,
    TWTooltipTrigger
} from '@optionswatch/client/ui';
import { cn } from '@optionswatch/client/utils/cn';
import { ScreenerTickerName } from '@optionswatch/common';
import { useAtom, useAtomValue } from 'jotai';
import Router from 'next/router';
import { useCallback, useState } from 'react';
import { ReactComponent as SearchIcon } from '../../../../../../../public/images/search.svg';
import { TWTooltipWrappedText } from '../../../../../../ui/tooltip-wrapped-text';
import RealtimeDataToolTip from './tooltip';

export function TWTickerSearch({
    onClose,
    initialValue,
    onSearch,
    className,
    placeholder = 'Search',
    blurOnSearch = true,
    commaDelimited = false
}: {
    onClose: () => void;
    initialValue: string | null;
    onSearch: (ticker: string) => void;
    className?: string;
    placeholder?: string;
    blurOnSearch?: boolean;
    commaDelimited?: boolean;
}) {
    const { tickerNameList } = useAtomValue(tickerNameListAggAtom);

    return (
        <InputWithAutoComplete
            defaultValue={initialValue ?? undefined}
            autoFocus
            placeholder={placeholder}
            searchAdornment={<SearchIcon className="w-5 h-5 text-gray-500" />}
            onSearch={({ id: newTicker }) => onSearch(newTicker.toUpperCase())}
            className={cn('ring-2 ring-palette-white rounded-md h-7 w-64', className)}
            autoCompleteContentClassName="max-h-[340px] top-7"
            autoCompleteRowComponent={(row) => (
                <div className="text-xs flex px-1 items-center gap-2 hover:bg-gray-700 py-1 ml-1 rounded-md cursor-pointer">
                    <span className="font-medium min-w-14 text-center text-branding-blue py-1 bg-branding-blue/10 rounded-md">
                        {row.id}
                    </span>
                    <span>{row.name}</span>
                </div>
            )}
            options={tickerNameList ?? []}
            filterFunction={(options, value) => {
                const values = commaDelimited ? value.split(/,\s*/) : [value];
                if (values.length == 0) return [];
                const lastValue = values[values.length - 1];

                if (!lastValue) return [];

                const [tickers, names]: ScreenerTickerName[][] = [[], []];
                for (const option of options) {
                    if (option.id == lastValue.toUpperCase()) tickers.unshift(option);
                    else if (option.id.startsWith(lastValue.toUpperCase())) tickers.push(option);
                    else if (option.name?.toLowerCase().startsWith(lastValue.toLowerCase())) names.push(option);
                }
                return [...tickers, ...names];
            }}
            onClose={onClose}
            blurOnSearch={blurOnSearch}
            commaDelimited={commaDelimited}
        />
    );
}

export function TWSearchMenu() {
    const [searchOpen, setSearchOpen] = useState(false);
    const [startingChar, setStartingChar] = useState<string | null>(null);
    const screenerRow = useAtomValue(screenerRowAtom);
    const visualizerHovered = useAtomValue(visualizerHoveredAtom);

    const [ticker, setLocalTicker] = useAtom(localTickerAtom);

    const handleClose = () => {
        setSearchOpen(false);
        setStartingChar(null);
    };

    const handleSearch = (newTicker: string) => {
        if (newTicker == ticker) {
            handleClose();
            return;
        }

        Router.replace({
            pathname: Router.pathname,
            query: {
                ...Router.query,
                ticker: newTicker
            }
        });

        setLocalTicker(newTicker);
    };

    useKeyHandler(
        useCallback(
            (e: KeyboardEvent) => {
                const target = e.target as HTMLElement | null;
                const tagName = target?.tagName.toLowerCase();
                if (tagName === 'input' || tagName === 'textarea' || tagName === 'select') {
                    // The event target is an input element, do not handle the event
                    return;
                }
                if (!visualizerHovered || searchOpen || e.key.length > 1) return;

                if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
                    e.preventDefault();
                    setSearchOpen(true);
                    return;
                } else if (!e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey && e.key !== ' ') {
                    setStartingChar(e.key);
                    setSearchOpen(true);
                }
            },
            [setSearchOpen, visualizerHovered, setStartingChar]
        )
    );

    if (searchOpen)
        return (
            <TWTickerSearch
                onClose={handleClose}
                initialValue={startingChar}
                onSearch={handleSearch}
                className="mr-4"
            />
        );

    return (
        <div className="flex min-w-0 mr-4">
            <TWButton
                className="flex cursor-pointer items-center py-0 px-2 h-[44px] max-w-full bg-palette-gray-700 gap-2"
                onClick={() => setSearchOpen(true)}
            >
                <TWTooltip>
                    <TWTooltipTrigger className="cursor-pointer">
                        <SearchIcon className="w-6 h-6 text-palette-gray-500" />
                    </TWTooltipTrigger>

                    <TWTooltipContent className="py-2 gap-1 items-start flex-row" alignOffset={-8} align="start">
                        <span className="rounded-sm text-palette-gray-400 border px-1 border-palette-gray-500">
                            ^ F
                        </span>
                        <span className="rounded-sm text-palette-gray-400 border px-1 border-palette-gray-500">
                            ⌘ F
                        </span>
                        <span className="text-palette-gray-400">or just type!</span>
                    </TWTooltipContent>
                </TWTooltip>
                <div className="flex flex-col items-start min-w-0">
                    <div className="flex flex-row items-center gap-1.5 font-semibold">
                        {screenerRow?.name} ({screenerRow?.id})
                        <RealtimeDataToolTip />
                    </div>
                    {screenerRow?.sector && (
                        <TWTooltipWrappedText
                            text={screenerRow.sector}
                            className="text-xs text-palette-gray-400 max-w-full overflow-hidden text-ellipsis cursor-pointer"
                            tooltipContentProps={{
                                side: 'bottom',
                                className: 'max-w-80'
                            }}
                        />
                    )}
                </div>
            </TWButton>
        </div>
    );
}
