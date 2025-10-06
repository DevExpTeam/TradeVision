import { isMobileAtom, marketOpenAtom } from '@optionswatch/client/atom/global';
import { MOBILE_PHONE_ADAPTIVE_WIDTH, ScreenerRecord } from '@optionswatch/common';
import { makeVisualizerPageTitle, NYSEMarket } from '@optionswatch/utils';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import _ from 'lodash';
import moment, { Moment, unitOfTime } from 'moment';
import { useRouter } from 'next/router';
import { Dispatch, SetStateAction, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { routeConfig } from '../components/layout/tabbar';
import { screenerRowAtom } from '../atom/visualizer';

export const useWindowDimensions = () => {
    // Initialize state with undefined width/height so server and client renders match
    // Learn more here: https://joshwcomeau.com/react/the-perils-of-rehydration/
    const [windowSize, setWindowSize] = useState<{ width?: number; height?: number }>({
        width: undefined,
        height: undefined
    });

    useEffect(() => {
        // only execute all the code below in client side
        // Handler to call on window resize
        function handleResize() {
            // Set window width/height to state
            setWindowSize({
                width: window.innerWidth,
                height: window.innerHeight
            });
        }
        new ResizeObserver(handleResize).observe(document.body);
        // Add event listener
        window.addEventListener('resize', handleResize);

        // Call handler right away so state gets updated with initial window size
        handleResize();

        // Remove event listener on cleanup
        return () => window.removeEventListener('resize', handleResize);
    }, []); // Empty array ensures that effect is only run on mount
    return windowSize;
};

export const useIsMobilePhone = (width?: number) => {
    const mobileWidth = width || MOBILE_PHONE_ADAPTIVE_WIDTH;
    const [isMobilePhone, setIsMobilePhone] = useState(
        typeof window !== 'undefined' ? window.innerWidth <= mobileWidth : false
    );
    const setIsMobile = useSetAtom(isMobileAtom);
    useEffect(() => {
        const computedWindowWidth = () => {
            setIsMobilePhone(window.innerWidth <= mobileWidth);
            setIsMobile(window.innerWidth <= mobileWidth);
        };

        computedWindowWidth();
        window.addEventListener('resize', computedWindowWidth, false);

        return () => window.removeEventListener('resize', computedWindowWidth);
    }, []);

    return isMobilePhone;
};

export const useCountdownTimer = (
    endDate: Moment,
    setEndDate?: Dispatch<SetStateAction<Moment>>,
    increaseByIfEnded?: { amount: number; unit: unitOfTime.Base }
) => {
    const [displayDate, setDisplayDate] = useState<{
        days: string;
        hours: string;
        minutes: string;
        seconds: string;
    } | null>(null);

    if (increaseByIfEnded && setEndDate && endDate.isBefore(moment().add(1, 'minute'))) {
        setEndDate(endDate.add(increaseByIfEnded.amount, increaseByIfEnded.unit));
    }

    useEffect(() => {
        const timer = setInterval(() => {
            if (endDate.isBefore(moment().add(1, 'minute'))) {
                setDisplayDate(null);
            } else {
                const duration = moment.duration(endDate.diff(moment()));

                const d = Math.floor(duration.days());
                const days = `${d > 9 ? '' : '0'}${d}`;
                duration.subtract(moment.duration(d, 'days'));

                const h = duration.hours();
                const hours = `${h > 9 ? '' : '0'}${h}`;
                duration.subtract(moment.duration(h, 'hours'));

                const m = duration.minutes();
                const minutes = `${m > 9 ? '' : '0'}${m}`;
                duration.subtract(moment.duration(m, 'minutes'));

                const s = duration.seconds();
                const seconds = `${s > 9 ? '' : '0'}${s}`;

                setDisplayDate(duration.get('millisecond') < 0 ? null : { days, hours, minutes, seconds });
            }
        }, 1000);

        return () => {
            if (timer) {
                clearInterval(timer);
            }
        };
    }, [displayDate]);

    return displayDate;
};

export const usePageTitle = (screenerRow?: ScreenerRecord) => {
    const { query, pathname } = useRouter();
    const getTitleMetaTitle = () => {
        let finalTitle;
        const { title, metaDataTitle } = makeVisualizerPageTitle(query, screenerRow);

        const navItem = routeConfig.filter((item) => item.pathname === pathname)[0];

        const isHomePath = pathname === '/';

        const SUFFIX_TRADE_VISION = '| TradeVision';

        if (isHomePath) {
            finalTitle = 'TradeVision | Get Wall Street Quality Data Now';
        } else if (!title && navItem) {
            finalTitle = `${navItem.title} ${SUFFIX_TRADE_VISION}`;
        } else if (title) {
            finalTitle = `${title} ${SUFFIX_TRADE_VISION}`;
        } else {
            finalTitle = 'TradeVision';
        }

        return {
            title: finalTitle,
            metaDataTitle: metaDataTitle ?? finalTitle
        };
    };

    const { title, metaDataTitle } = useMemo(() => getTitleMetaTitle(), [query, pathname]);

    return { title, metaDataTitle };
};

export function useUpdateMarketStatus() {
    const setMarketOpen = useSetAtom(marketOpenAtom);

    useEffect(() => {
        const updateStatus = () => {
            setMarketOpen(new NYSEMarket().isOpen());
        };

        updateStatus();

        const interval = setInterval(updateStatus, 10000); // 10 seconds

        return () => clearInterval(interval);
    }, [setMarketOpen]);
}

export const useDebouncedCallback = (func: Function, wait: number) => {
    const timeout = useRef<NodeJS.Timer>();

    const callback = useCallback(
        (...args) => {
            const later = () => {
                clearTimeout(timeout.current);
                func(...args);
            };

            clearTimeout(timeout.current);
            timeout.current = setTimeout(later, wait);
        },
        [func, wait]
    );
    return [callback, () => clearTimeout(timeout.current)];
};
