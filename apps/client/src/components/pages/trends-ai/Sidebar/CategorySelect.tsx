import { FC, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAtom, useAtomValue } from 'jotai';
import moment from 'moment';

import { authSubscribedAtom } from '@optionswatch/client/atom/global';
import { selectedBreakoutDateAtom, selectedTrendAiCategoryAtom } from '@optionswatch/client/atom/trends-ai';
import { LatestBreakoutDatesRecord, TrendsAlertTypeA0 } from '@optionswatch/common';

import { useSession } from '@optionswatch/client/context/SessionProvider';
import { ArrowLeft, ChevronDown } from 'lucide-react';
import { TWButton, TWSelect, TWSelectContent, TWSelectItem, TWSelectTrigger } from '@optionswatch/client/ui';

const trendsAiCategoriesMap = {
    // [TrendsAlertTypeA0.BUY_MINUS]: { displayName: 'HOLD', color: '#1EB66899' },
    [TrendsAlertTypeA0.BUY]: { displayName: 'BULLISH', color: '#1EB668' },
    [TrendsAlertTypeA0.EXIT]: { displayName: 'BEARISH', color: '#FF2A2A' },
    [TrendsAlertTypeA0.HOT]: { displayName: 'HOT 🔥', color: '#FFB054' },
    [TrendsAlertTypeA0.BREAKOUT]: {
        displayName: 'BREAKOUT 🚀',
        color: '#5470ff'
    }
};

const trendsAiCategories = [
    TrendsAlertTypeA0.HOT,
    TrendsAlertTypeA0.BREAKOUT,
    // TrendsAlertTypeA0.BUY_MINUS,
    TrendsAlertTypeA0.BUY,
    TrendsAlertTypeA0.EXIT
];

interface ISelectProps {
    breakoutRecentDates?: Array<LatestBreakoutDatesRecord>;
}

export const TrendAiCategorySelect: FC<ISelectProps> = ({ breakoutRecentDates }) => {
    const [selectedTrendAiCategory, setSelectedTrendAiCategory] = useAtom(selectedTrendAiCategoryAtom);
    const [selectedBreakoutDate, setSelectedBreakoutDate] = useAtom(selectedBreakoutDateAtom);
    const isSubActive = useAtomValue(authSubscribedAtom);

    const { session } = useSession();

    const containerRef = useRef<HTMLDivElement>(null);

    const [scrollConfig, setScrollConfig] = useState<{ active: boolean; direction: 'right' | 'left' }>({
        active: false,
        direction: 'right'
    });
    const currentBreakout = useMemo(() => {
        return breakoutRecentDates?.find(({ date }) => date === selectedBreakoutDate);
    }, [selectedBreakoutDate, breakoutRecentDates]);

    useEffect(() => {
        const sidebarContainer = containerRef.current?.parentElement;

        const resizeHandler = () => {
            if (containerRef?.current) {
                const selectWrapper = containerRef.current;

                if (sidebarContainer) {
                    setScrollConfig({
                        active: selectWrapper.scrollWidth > sidebarContainer.clientWidth,
                        direction: !selectWrapper.scrollLeft ? 'right' : 'left'
                    });
                }
            }
        };

        window.addEventListener('resize', resizeHandler);
        containerRef.current?.addEventListener('scroll', resizeHandler);
        sidebarContainer?.addEventListener(
            'transitionend',
            ({ propertyName }) => propertyName === 'width' && resizeHandler()
        );

        resizeHandler();

        () => {
            window.removeEventListener('resize', resizeHandler);
            containerRef.current?.removeEventListener('scroll', resizeHandler);
            sidebarContainer?.removeEventListener('transitionend', resizeHandler);
        };
    }, [containerRef]);

    const scrollHandler = useCallback(() => {
        containerRef.current?.scrollBy({
            left: scrollConfig.direction === 'right' ? 200 : -200,
            top: 0,
            behavior: 'smooth'
        });
    }, [containerRef, scrollConfig]);

    return (
        <>
            {/* <CategorySelectWrapper isSubActive={isSubActive} ref={containerRef}> */}
            <div
                ref={containerRef}
                data-subscribed={isSubActive || undefined}
                className="flex flex-row justify-between bg-gray-900 p-2 font-medium overflow-hidden relative not-data-subscribed:rounded-t-lg max-lg:gap-2 max-md:not-data-subscribed:rounded-t-none"
            >
                {trendsAiCategories.map((trendsAiCategoryKey) => {
                    const { isBeta } = trendsAiCategoriesMap[trendsAiCategoryKey];

                    return (
                        session &&
                        (isBeta ? !!session.user?.flags?.beta : true) && (
                            <div
                                className="flex items-center gap-1 cursor-pointer py-2 px-1 border-b-2 border-transparent text-sm whitespace-nowrap disabled:text-gray-500 disabled:cursor-default"
                                style={{
                                    color:
                                        selectedTrendAiCategory === trendsAiCategoryKey
                                            ? trendsAiCategoriesMap[trendsAiCategoryKey].color
                                            : undefined,
                                    borderColor:
                                        selectedTrendAiCategory == trendsAiCategoryKey ? 'currentcolor' : undefined
                                }}
                                onClick={() => setSelectedTrendAiCategory(trendsAiCategoryKey)}
                            >
                                {trendsAiCategoriesMap[trendsAiCategoryKey].displayName}
                            </div>
                        )
                    );
                })}
                {scrollConfig.active && (
                    <TWButton
                        onClick={scrollHandler}
                        data-right={scrollConfig.direction === 'right' ? true : undefined}
                        className="group sticky w-auto aspect-square h-full p-0 bg-gray-800 right-[calc(100%-32px)] data-right:right-0 transition-colors"
                    >
                        <ArrowLeft className="group-data-right:rotate-180 w-5 h-5 stroke-gray-500" />
                    </TWButton>
                )}
                {/* {scrollConfig.active && (
                    <ArrowWrapper onClick={scrollHandler} direction={scrollConfig.direction}>
                        <ArrowIconSvg />
                    </ArrowWrapper>
                )} */}
            </div>
            {/* </CategorySelectWrapper> */}
            {selectedTrendAiCategory === TrendsAlertTypeA0.BREAKOUT && breakoutRecentDates && currentBreakout && (
                <TWSelect value={currentBreakout.date} onValueChange={setSelectedBreakoutDate}>
                    <TWSelectTrigger className="flex items-center text-xs text-gray-500 bg-gray-900 pl-3 py-1 cursor-pointer group">
                        <div className="flex justify-between items-center w-full py-2">
                            {`${moment(currentBreakout.date).format('ddd, MMM D YYYY')}`}
                            <span className="text-gray-500">{`${currentBreakout.breakoutLength} breakouts`}</span>
                        </div>
                        <ChevronDown className="w-4 h-4 mx-2 group-data-[state=open]:rotate-180 transition-transform duration-200" />
                    </TWSelectTrigger>
                    <TWSelectContent>
                        {breakoutRecentDates.map(({ date, breakoutLength }) => {
                            return (
                                <TWSelectItem
                                    key={date}
                                    className="flex justify-between items-center w-full py-2 pr-8"
                                    value={date}
                                >
                                    {`${moment(date).format('ddd, MMM D YYYY')}`}
                                    <span className="text-gray-500">{`${breakoutLength} breakouts`}</span>
                                </TWSelectItem>
                            );
                        })}
                    </TWSelectContent>
                </TWSelect>
            )}
        </>
    );
};
