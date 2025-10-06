import { useAtom, useAtomValue } from 'jotai';
import { useMemo } from 'react';

import { authSubscribedAtom, marketOpenAtom } from '@optionswatch/client/atom/global';
import {
    isSidebarExpandedAtom,
    trendsBreakoutRecentDatesQueryAtom,
    trendsBreakoutsQAtom,
    trendsWidgetActiveTickerAtom,
    trendsWidgetChartDataQueryAtom,
    trendsWidgetStocksDataQueryAtom
} from '@optionswatch/client/atom/trends-ai';
import { useIsMobilePhone } from '@optionswatch/client/hooks';
import { ClientRoutes, MOBILE_PHONE_ADAPTIVE_WIDTH } from '@optionswatch/common';

import { TrendsAiBacktestSummary } from '../../common/trends-backtest-summary';
import { TrendsDisclaimer } from '../../common/trends-disclaimer';
import { Chart } from '../../common/trends-widget';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

import { ReactComponent as Logo } from '../../../../public/logo-white.svg';
import { Spinner, TWTooltip, TWTooltipContent, TWTooltipTrigger } from '@optionswatch/client/ui';
import { ArrowUpRight, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { TickerSearch } from './ticker-search';

function TrendsAI() {
    const isSubActive = useAtomValue(authSubscribedAtom);
    const activeTicker = useAtomValue(trendsWidgetActiveTickerAtom);
    const marketOpen = useAtomValue(marketOpenAtom);
    const [isSidebarExpanded, setIsSidebarExpanded] = useAtom(isSidebarExpandedAtom);

    const [{ data: breakoutRecentDatesData, isLoading: breakoutRecentDatesLoading }] = useAtom(
        trendsBreakoutRecentDatesQueryAtom
    );
    const [{ data: breakoutsData }] = useAtom(trendsBreakoutsQAtom);
    const [{ data, isLoading: chartDataLoading }] = useAtom(trendsWidgetChartDataQueryAtom);
    const [{ data: stocksData, fetchNextPage, isFetching, isLoading: stocksDataLoading, isRefetching }] = useAtom(
        trendsWidgetStocksDataQueryAtom
    );

    const totalMatches = useMemo(() => stocksData?.pages?.[0]?.totalCount ?? 0, [stocksData]);
    const items = useMemo(
        () =>
            stocksData?.pages?.flatMap((page) => page?.data.map(({ id, ...rest }) => ({ ...rest, id, symbol: id }))) ??
            [],
        [stocksData]
    );

    const stockData = useMemo(() => items.find(({ id }) => id === activeTicker), [items, activeTicker]);
    const isMobilePhone = useIsMobilePhone(MOBILE_PHONE_ADAPTIVE_WIDTH);

    return (
        <div
            className="v-flex items-start justify-start w-[calc(100%+32px+24px)] -ml-8 h-full not-data-subscribed:h-[calc(100%-64px)] max-h-[calc(100vh-16px)] not-data-subscribed:max-h-[calc(100vh-16px-64px)] relative max-lg:w-[calc(100%+32px)] max-lg:-ml-4 max-lg:mt-0 max-md:h-[calc(100dvh-69px)] max-md:not-data-subscribed:h-[calc(100dvh-108px-69px)] max-md:max-h-[calc(100dvh-69px)] max-md:not-data-subscribed:max-h-[calc(100dvh-108px-69px)] max-md:w-[calc(100%+32px)]"
            data-subscribed={isSubActive || undefined}
        >
            {stocksDataLoading || breakoutRecentDatesLoading ? (
                <Spinner className="m-auto" />
            ) : (
                <>
                    <TopBar marketOpen={marketOpen} />
                    <div className="v-flex items-start justify-start p-4 pb-0 ga-1 h-[calc(100%-56px)] w-full max-md:pt-0 max-md:pb-2 max-md:h-[calc(100%-40px)]">
                        <div
                            className="group flex items-center justify-between data-expanded:gap-1 h-[calc(100%-140px)] w-full max-md:flex-col-reverse max-md:h-full max-md:gap-0.5"
                            data-expanded={isSidebarExpanded || undefined}
                        >
                            <Sidebar
                                items={items}
                                breakoutRecentDates={breakoutRecentDatesData}
                                totalMatches={totalMatches}
                                fetchNextPage={fetchNextPage}
                                isFetching={isFetching}
                                isItemsLoading={isRefetching}
                            />
                            <div
                                className="v-flex items-center transition-all duration-200 h-full w-full group-data-expanded:w-[calc(100%-360px-4px)] max-lg:group-data-expanded:w-[calc(100%-240px-4px)] bg-gray-900 rounded-md relative [&_.chart-container]:whitespace-nowrap! [&_.chart-header]:flex-wrap not-subscribed:rounded-t-none max-md:w-full! max-md:rounded-none max-md:[&_chart-header]:flex-row max-md:[&_chart-header]:flex-nowrap max-md:[&_chart-header]:p-2.5 max-md:[&_chart-header]:gap-2 max-md:[&_chart-header]:[&_trends-summary-wrapper]:w-full"
                                data-subscribed={isSubActive || undefined}
                            >
                                {/* <ChartWrapper isSubActive={isSubActive} isSidebarExpanded={isSidebarExpanded}> */}
                                {!isMobilePhone && (
                                    <TWTooltip>
                                        <TWTooltipTrigger
                                            onClick={() => setIsSidebarExpanded(!isSidebarExpanded)}
                                            className="flex items-center justify-center cursor-pointer w-8 h-8 absolute top-7.5 left-0 z-10 hover:opacity-80"
                                        >
                                            <ChevronRight className="group-data-expanded:rotate-180 transition-transform duration-200 w-4 h-4 stroke-gray-500 stroke-3" />
                                        </TWTooltipTrigger>
                                        <TWTooltipContent side="bottom">
                                            {`${isSidebarExpanded ? 'Hide' : 'Show'} sidebar`}
                                        </TWTooltipContent>
                                    </TWTooltip>
                                )}
                                {/* {!isMobilePhone && (
                                    <Tooltip
                                        title={
                                            <>
                                                <Typography variant="caption" className="title">
                                                    {`${isSidebarExpanded ? 'Hide' : 'Show'} sidebar`}
                                                </Typography>
                                            </>
                                        }
                                    >
                                        <ShrinkExpandButton
                                            expanded={isSidebarExpanded}
                                            onClick={() => setIsSidebarExpanded(!isSidebarExpanded)}
                                        >
                                            <ChevronIcon />
                                        </ShrinkExpandButton>
                                    </Tooltip>
                                )} */}
                                {chartDataLoading ? (
                                    <Spinner className="m-auto" />
                                ) : (
                                    data?.priceData &&
                                    stockData && (
                                        <Chart
                                            predictionsData={data?.predictionData || null}
                                            priceData={data?.priceData}
                                            breakoutsData={breakoutsData?.breakout_dates || []}
                                            stockData={stockData}
                                            scrollable
                                            wrapperClassName={'chart-container'}
                                            headerClassName={'chart-header'}
                                            headerAdornment={
                                                <div className="flex flex-row gap-3 trends-summary-wrapper">
                                                    {/* <Stack direction="row" gap={3} className="trends-summary-wrapper"> */}
                                                    {data?.metadata && (
                                                        <TrendsAiBacktestSummary metadata={data?.metadata} />
                                                    )}
                                                    {isMobilePhone && (
                                                        <Link
                                                            href={`${ClientRoutes.VISUALIZER}?ticker=${activeTicker}`}
                                                            target="_blank"
                                                            className="v-flex items-center justify-center w-10 h-10 rounded-md bg-gray-800 transition-opacity hover:opacity-80 ml-auto"
                                                        >
                                                            <ArrowUpRight className="w-4 h-4 stroke-gray-500 stroke-3" />
                                                        </Link>
                                                    )}
                                                    {/* {isMobilePhone && (
                                                        <ChartPredictionLinkWrapper
                                                            href={`${ClientRoutes.VISUALIZER}?ticker=${activeTicker}`}
                                                            target="_blank"
                                                        >
                                                            <ArrowIcon />
                                                        </ChartPredictionLinkWrapper>
                                                    )} */}
                                                    {/* </Stack> */}
                                                </div>
                                            }
                                        />
                                    )
                                )}
                                <Logo className="logo absolute bottom-[70px] z-100 left-[40px] scale-150 max-lg:scale-100 max-lg:left-[10px] max-md:hidden" />
                                {/* </ChartWrapper> */}
                            </div>
                            {isSubActive && isMobilePhone && <TickerSearch />}
                        </div>

                        <div className="flex p-4 w-full bg-gray-900 rounded-md h-[140px] overflow-auto max-sm:hidden">
                            {/* <DisclaimerWrapper> */}
                            <TrendsDisclaimer />
                            {/* </DisclaimerWrapper> */}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

export default TrendsAI;
