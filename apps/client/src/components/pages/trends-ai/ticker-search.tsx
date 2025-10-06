import { trendsWidgetActiveTickerAtom, trendsWidgetSearchedTickerAtom } from '@optionswatch/client/atom/trends-ai';
import { useAtom } from 'jotai';
import { useState } from 'react';
import { TWTickerSearch } from '../charts/left/top/selected-row-info/ticker-search';
import { TWButton } from '@optionswatch/client/ui';
import { CircleX } from 'lucide-react';

export function TickerSearch() {
    const [activeTicker, setActiveTicker] = useAtom(trendsWidgetActiveTickerAtom);
    const [searchedTicker, setSearchedTicker] = useAtom(trendsWidgetSearchedTickerAtom);
    const [initialValue, setInitialValue] = useState<string | null>('');

    return (
        <div className="w-full relative">
            <TWTickerSearch
                className="h-11 bg-gray-900 w-full ring-0"
                initialValue={searchedTicker ?? null}
                onClose={() => {}}
                onSearch={(ticker) => {
                    setSearchedTicker(ticker);
                    setActiveTicker(ticker);
                    // setInitialValue(initialValue == null ? '' : null);
                }}
            />
            {searchedTicker && (
                <TWButton
                    className="absolute flex text-palette-gray-200 gap-1 right-3 top-3 text-xs bg-branding-blue/20 px-2 py-1 hover:bg-branding-blue/10 active:bg-branding-blue/20"
                    onClick={() => {
                        setActiveTicker(undefined);
                        setSearchedTicker(undefined);
                    }}
                >
                    {activeTicker}
                    <CircleX className="w-4 h-4 stroke-palette-gray-300" />
                </TWButton>
            )}
        </div>
    );
}
