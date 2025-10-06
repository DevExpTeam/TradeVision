import { FC, useEffect, useMemo, useRef, useState } from 'react';
import { useAtom, useAtomValue } from 'jotai';
import { useInView } from 'react-intersection-observer';
import { FetchNextPageOptions, InfiniteData, InfiniteQueryObserverResult } from '@tanstack/query-core';

import { authSubscribedAtom } from '@optionswatch/client/atom/global';
import {
    breakoutSelectedDateEAtom,
    isSidebarExpandedAtom,
    trendsWidgetActiveTickerAtom,
    trendsWidgetActiveTickerEAtom,
    trendsWidgetSearchedTickerAtom
} from '@optionswatch/client/atom/trends-ai';
import { useIsMobilePhone } from '@optionswatch/client/hooks';
import { trendLineMapper } from '@optionswatch/client/components/common/trends-widget/utils';

import {
    ClientRoutes,
    LatestBreakoutDatesRecord,
    MOBILE_PHONE_ADAPTIVE_WIDTH,
    ScreenerRecord
} from '@optionswatch/common';

import { TrendAiCategorySelect } from './CategorySelect';

import { TWTooltipWrappedText } from '@optionswatch/client/ui/tooltip-wrapped-text';
import { CircleX, Lock } from 'lucide-react';
import { Spinner, TWButton } from '@optionswatch/client/ui';
import Link from 'next/link';
import { TWTickerSearch } from '../../charts/left/top/selected-row-info/ticker-search';
import { TickerSearch } from '../ticker-search';

interface IProps {
    items: Array<ScreenerRecord & { symbol: string }>;
    totalMatches: number;
    breakoutRecentDates?: Array<LatestBreakoutDatesRecord>;
    fetchNextPage: (
        options?: FetchNextPageOptions | undefined
    ) => Promise<
        InfiniteQueryObserverResult<
            InfiniteData<{ data: ScreenerRecord[]; totalCount: number } | undefined, unknown>,
            Error
        >
    >;
    isFetching: boolean;
    isItemsLoading: boolean;
}
export const Sidebar: FC<IProps> = ({
    items,
    totalMatches,
    breakoutRecentDates,
    fetchNextPage,
    isFetching,
    isItemsLoading
}) => {
    const { ref, inView } = useInView();
    const isMobilePhone = useIsMobilePhone(MOBILE_PHONE_ADAPTIVE_WIDTH);

    const isSubActive = useAtomValue(authSubscribedAtom);
    const [activeTicker, setActiveTicker] = useAtom(trendsWidgetActiveTickerAtom);
    const [isSidebarExpanded, setIsSidebarExpanded] = useAtom(isSidebarExpandedAtom);
    const [searchedTicker, setSearchedTicker] = useAtom(trendsWidgetSearchedTickerAtom);
    const [initialValue, setInitialValue] = useState<string | null>('');

    const [isItemsWrapperScrollable, setIsItemsWrapperScrollable] = useState(true);
    const itemsWrapperRef = useRef<HTMLElement | null>(null);

    const top5tickers = useMemo(() => items.slice(0, 5).map(({ symbol }) => symbol), [items]);
    const canFetchMore = useMemo(() => items.length < totalMatches, [totalMatches, items.length]);

    useEffect(() => {
        if (inView && !isFetching && canFetchMore) {
            fetchNextPage();
        }
    }, [inView, canFetchMore]);

    useEffect(() => {
        if (itemsWrapperRef?.current) {
            const { scrollHeight, clientHeight } = itemsWrapperRef.current;
            setIsItemsWrapperScrollable(scrollHeight > clientHeight);
        }
    }, [items]);

    useAtom(trendsWidgetActiveTickerEAtom);
    useAtom(breakoutSelectedDateEAtom);

    return (
        <div
            className="v-flex h-full w-0 relative transition-all duration-200 rounded-lg data-expanded:w-[360px] max-lg:data-expanded:w-[240px]  max-md:w-full! max-md:max-h-[calc(50%-24px)] max-md:data-ticker:h-fit"
            data-expanded={isSidebarExpanded || undefined}
            data-ticker={searchedTicker || undefined}
        >
            {/* <SidebarWrapper searchedTicker={!!searchedTicker} expanded={isSidebarExpanded}> */}
            {/* {isSubActive && !isMobilePhone && <TickerSearch />} */}
            {isSubActive && !isMobilePhone && <TickerSearch />}
            {!searchedTicker && (isMobilePhone ? true : isSidebarExpanded) && (
                <TrendAiCategorySelect breakoutRecentDates={breakoutRecentDates} />
            )}
            <div
                className="v-flex items-center bg-gray-900 max-w-[360px] overflow-auto rounded-b-lg h-full relative max-md:max-w-none max-md:pr-2"
                style={{
                    padding: isSidebarExpanded ? '8px' : '0px',
                    paddingRight: isItemsWrapperScrollable || isSidebarExpanded ? '0px' : '8px'
                }}
            >
                {/* <ItemsWrapper
                 ref={itemsWrapperRef}
                 scrollable={isItemsWrapperScrollable}
                 isSidebarExpanded={isSidebarExpanded}
             > */}
                {(isMobilePhone ? true : isSidebarExpanded) ? (
                    isItemsLoading ? (
                        <div className="m-auto">
                            <Spinner size={20} />
                        </div>
                    ) : items?.length ? (
                        items.map(({ symbol, name, stockPriceCurrent, percentChange, trendAlertType }, index, arr) => {
                            const isPositivePercentChange = (percentChange as number) > 0;
                            const isLocked = isSubActive ? false : !top5tickers.includes(symbol);
                            const trendType = trendAlertType !== undefined ? trendAlertType : 'N/A';

                            const signal = trendLineMapper[trendType]?.signalVariant;
                            // const signal = 'breakout';
                            const signalDirection = isLocked
                                ? undefined
                                : signal === 'positive'
                                ? 'up'
                                : signal === 'negative'
                                ? 'down'
                                : signal === 'breakout'
                                ? 'breakout'
                                : undefined;

                            return (
                                <Link
                                    key={`${symbol}_${index}`}
                                    href={ClientRoutes.UPGRADE}
                                    ref={arr.length - 5 === index ? ref : undefined}
                                    onClick={(e) => {
                                        if (!isLocked) {
                                            e.preventDefault();
                                            setActiveTicker(symbol);
                                            return false;
                                        }
                                    }}
                                    className="group flex justify-between rounded-md w-full p-4 relative data-active:bg-gray-800 cursor-pointer transition-all duration 200 overflow-hidden min-h-[76px] hover:opacity-80 max-sm:p-2 max-sm:min-h-[56px]"
                                    data-active={activeTicker === symbol || undefined}
                                >
                                    <span className="not-group-data-active:hidden absolute top-0 left-0 h-full w-1.5 bg-gradient-to-b from-branding-blue to-branding-purple" />
                                    {/* <StockCard
                                        key={`${symbol}_${index}`}
                                        active={activeTicker === symbol}
                                        href={ClientRoutes.UPGRADE}
                                        ref={arr.length - 5 === index ? ref : undefined}
                                        onClick={(e) => {
                                            if (!isLocked) {
                                                e.preventDefault();
                                                setActiveTicker(symbol);
                                                return false;
                                            }
                                        }}
                                    > */}
                                    {/* <Stack sx={{ flex: '1', gap: '4px', maxWidth: 'calc(100% - 115px)' }}> */}
                                    <div className="v-flex flex-1 gap-1 max-w-[calc(100%-115px)] max-sm:pl-1">
                                        {/* <StockCardrRowWrapper> */}
                                        <div className="flex items-end gap-1 whitespace-nowrap">
                                            <span className="text-lg font-medium leading-4.5 max-md:text-base">
                                                {symbol}
                                            </span>
                                            {/* <Typography variant="body1">{symbol}</Typography> */}
                                            <TWTooltipWrappedText
                                                text={name || symbol}
                                                className="text-sm text-gray-500 leading-4.5 overflow-hidden max-md:text-xs"
                                            />
                                            {/*
                                            <TooltipWrappedText
                                                text={name || symbol}
                                                typographyProps={{
                                                    variant: 'caption',
                                                    color: theme.palette.text.secondary
                                                }}
                                            /> */}
                                        </div>
                                        {/* </StockCardrRowWrapper> */}
                                        {/* <StockCardrRowWrapper> */}
                                        <div
                                            className="group flex items-end gap-1 font-medium whitespace-nowrap"
                                            data-direction={isPositivePercentChange ? 'up' : 'down'}
                                        >
                                            <span className="text-sm">{`$ ${stockPriceCurrent}`}</span>
                                            <span className="text-price-group text-sm">{`${
                                                isPositivePercentChange ? '+' : ''
                                            }${percentChange as number}%`}</span>
                                        </div>
                                        {/* </StockCardrRowWrapper> */}
                                    </div>
                                    {/* </Stack> */}
                                    {trendLineMapper[trendType] && (
                                        <div
                                            className="group flex items-center justify-center gap-1 py-0.5 px-1.5 rounded-3xl max-h-[24px] bg-gray-500/5 data-[direction=up]:bg-positive/5 data-[direction=down]:bg-negative/5 data-[direction=breakout]:bg-[#5470ff]/5"
                                            data-direction={signalDirection}
                                        >
                                            {/* <SignalLabelWrapper
                                                variant={
                                                    isLocked
                                                        ? 'neutral'
                                                        : trendLineMapper[trendType]?.signalVariant || 'neutral'
                                                }
                                            > */}
                                            {isLocked ? (
                                                <Lock className="w-4 h-4 stroke-gray-500" />
                                            ) : (
                                                trendLineMapper[trendType]?.Icon
                                            )}
                                            <span className="text-sm text-gray-500 font-medium text-price-group group-data-[direction=breakout]:text-[#5470ff]">
                                                {isLocked ? 'Unlock now' : trendLineMapper[trendType]?.title}
                                            </span>
                                            {/* <Typography variant="body2">
                                                {!isLocked ? 'Unlock now' : trendLineMapper[trendType]?.title}
                                            </Typography> */}
                                            {/* </SignalLabelWrapper> */}
                                        </div>
                                    )}
                                    {/* </StockCard> */}
                                </Link>
                            );
                        })
                    ) : (
                        <span className="flex flex-1 items-center text-xs text-gray-500">No data for now</span>
                        // <Typography
                        //     variant="caption"
                        //     sx={{
                        //         display: 'flex',
                        //         flex: '1',
                        //         alignItems: 'center',
                        //         color: theme.palette.text.secondary
                        //     }}
                        // >
                        //     No data for now
                        // </Typography>
                    )
                ) : null}
                {!!items.length && canFetchMore && !isItemsLoading && (
                    <div className="m-auto py-1">
                        <Spinner size={20} />
                    </div>
                    // <CircularProgress sx={{ margin: 'auto' }} size={20} />
                )}
                {/* </ItemsWrapper> */}
            </div>
            {/* </SidebarWrapper> */}
        </div>
    );
};
