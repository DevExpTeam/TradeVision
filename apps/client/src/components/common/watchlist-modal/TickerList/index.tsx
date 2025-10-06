import { FC, ReactElement, useEffect, useMemo } from 'react';

import { ScreenerRecord } from '@optionswatch/common';

// import { ReactComponent as CloseIcon } from '../../../../../public/images/close.svg';
import { FetchNextPageOptions, InfiniteData, InfiniteQueryObserverResult } from '@tanstack/query-core';
import { X } from 'lucide-react';
import { useInView } from 'react-intersection-observer';
import { Spinner } from '../../../../ui';
import { TWTooltipWrappedText } from '../../../../ui/tooltip-wrapped-text';
import WatchlistIcon from '../../icons/watchlist';

interface IProps {
    rows: ScreenerRecord[];
    onTickerDelete?: (id: ScreenerRecord['id']) => void;
    totalMatches: number;
    fetchNextPage: (
        options?: FetchNextPageOptions | undefined
    ) => Promise<InfiniteQueryObserverResult<InfiniteData<any, unknown>, Error>>;
    isRefetching: boolean;
    renderRow?: (row: ScreenerRecord, ref?: (node?: Element | null) => void | undefined) => ReactElement;
    showEmpty?: boolean;
}

export const TickersList: FC<IProps> = ({
    rows,
    onTickerDelete,
    totalMatches,
    fetchNextPage,
    isRefetching,
    renderRow,
    showEmpty = true
}) => {
    const { ref, inView } = useInView();

    const canFetchMore = useMemo(() => rows.length < totalMatches, [totalMatches, rows.length]);

    useEffect(() => {
        if (inView && !isRefetching && canFetchMore) {
            fetchNextPage?.();
        }
    }, [inView, canFetchMore, isRefetching]);

    return rows.length ? (
        <div className="flex flex-col gap-1">
            {renderRow
                ? rows?.map((row, index, arr) => renderRow(row, arr.length - 10 === index ? ref : undefined))
                : rows.map(({ id, name }, index, arr) => (
                      <div
                          key={id}
                          ref={arr.length - 10 === index ? ref : undefined}
                          className="grid grid-cols-[1fr_6fr_1fr] items-center gap-2 w-full p-1 relative user-select-none"
                      >
                          <div className="w-15 h-6 rounded-sm bg-palette-black font-medium text-sm justify-center items-center flex">
                              {id}
                          </div>
                          {name && (
                              <TWTooltipWrappedText
                                  text={name}
                                  className="overflow-hidden whitespace-nowrap text-ellipsis w-full block text-sm font-medium text-palette-gray-400"
                              />
                          )}
                          {onTickerDelete && (
                              <X
                                  className="w-4 h-4 cursor-pointer ml-auto text-palette-gray-500"
                                  onClick={() => onTickerDelete(id)}
                              />
                          )}
                      </div>
                  ))}
            {isRefetching && <Spinner size={20} />}
        </div>
    ) : showEmpty ? (
        <div className="flex flex-col items-center justify-center w-full h-full">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-lemon text-palette-black mb-6">
                <WatchlistIcon />
            </div>
            <p className="text-sm font-semibold text-palette-white">Add your first ticker</p>
            <p className="text-xs text-palette-gray-500">Add tickers in the Screener or use the input above</p>
        </div>
    ) : null;
};
