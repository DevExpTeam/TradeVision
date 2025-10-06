import React, { FC, useCallback } from 'react';
import { InputWithAutoComplete } from '@optionswatch/client/ui';
import { cn } from '@optionswatch/client/utils/cn';
import { ListFilter, SearchIcon } from 'lucide-react';
import { useAtomValue } from 'jotai';
import { tickerNameListAggAtom } from '@optionswatch/client/atom/screener';
import { ScreenerTickerName } from '@optionswatch/common';

interface IProps {
    onSearchRowClick: (id: string) => void;
    onFilterClick: () => void;
}

export const TickerSearchCell: FC<IProps> = ({ onSearchRowClick, onFilterClick }) => {
    const onResultsRowClick = useCallback(
        (id: string) => {
            onSearchRowClick(id);
        },
        [onSearchRowClick]
    );

    const { tickerNameList } = useAtomValue(tickerNameListAggAtom);

    return (
        <InputWithAutoComplete
            defaultValue={undefined}
            anchorAsChild
            placeholder={'Ticker'}
            searchAdornment={<SearchIcon className="w-5 h-5 text-white" />}
            onSearch={({ id: newTicker }, e) => {
                onResultsRowClick(newTicker);
                e?.stopPropagation();
            }}
            className={cn('relative h-full w-full text-white text-sm rounded-lg')}
            autoCompleteContentClassName="max-h-[340px] mt-2.5 ml-[-32px]"
            inputClassName="group h-full"
            endAdornment={<ListFilter size={16} className="absolute right-0 stroke-gray-500" onClick={onFilterClick} />}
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
                const [tickers, names]: ScreenerTickerName[][] = [[], []];
                for (const option of options) {
                    if (option.id == value.toUpperCase()) tickers.unshift(option);
                    else if (option.id.startsWith(value.toUpperCase())) tickers.push(option);
                    else if (option.name?.toLowerCase().startsWith(value.toLowerCase())) names.push(option);
                }
                return [...tickers, ...names];
            }}
            onClick={(e) => e.stopPropagation()}
            blurOnSearch
        />
    );
};
