import { useAtom, useAtomValue } from 'jotai';
import moment from 'moment';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Fragment, ReactNode, SVGProps, useEffect, useMemo, useState } from 'react';

import { importantUpcomingEventsDataQAtom } from '@optionswatch/client/atom/events';
import { activeTabAtom, isTabbarExpandedAtom } from '@optionswatch/client/atom/global';
import {
    eventNotificationLastTimeViewedAtom,
    updatesDataQAtom,
    viewedNotificationsAtom
} from '@optionswatch/client/atom/global/updates';
import { useSession } from '@optionswatch/client/context/SessionProvider';
import { useIsMobilePhone } from '@optionswatch/client/hooks';
import { ClientRoutes, TAB_MENU } from '@optionswatch/common';

import { NotificationTooltip } from './NotificationTooltip';
import { UpdatesComponent } from './UpdatesComponent';
import { CountAdornment } from './UpdatesComponent/CountAdornment';

import { AccountIcon } from '@optionswatch/client/components/common/icons/account';
import { ScreenerIcon } from '@optionswatch/client/components/common/icons/screener';
import { SmartIcon } from '@optionswatch/client/components/common/icons/smart';
import { TrendsAiIcon } from '@optionswatch/client/components/common/icons/trends-ai';
import { VisualizerIcon } from '@optionswatch/client/components/common/icons/visualizer';
import { InfoIcon } from '../../common/icons/info';
import { TabbarLogo } from '../../common/icons/tabbar-logo';
import { TradesIcon } from '../../common/icons/trades';
import { VisualizerControls } from './visualizer-controls';

interface RouteTabConfig {
    pathname: string;
    childUrls?: Array<TAB_MENU>;
    title: string;
    IconComponent: (props: SVGProps<SVGSVGElement>) => ReactNode;
    hideOnMobile?: boolean;
    betaTest?: boolean;
    betaIcon?: boolean;
    order: number;
    hide?: boolean;
}

export interface ComponentTabConfig extends Omit<RouteTabConfig, 'pathname'> {
    id: string;
    Component: ReactNode;
    renderAdornment?: () => ReactNode;
    renderTooltip?: () => ReactNode;
}

export const routeConfig: Array<RouteTabConfig> = [
    {
        pathname: ClientRoutes.TRENDS_AI,
        title: 'TrendsAI',
        IconComponent: TrendsAiIcon,
        order: 1
    },
    {
        pathname: ClientRoutes.SCREENER,
        title: 'Screener',
        IconComponent: ScreenerIcon,
        order: 2
    },
    {
        pathname: ClientRoutes.VISUALIZER,
        title: 'Visualizer',
        IconComponent: VisualizerIcon,
        order: 3,
        hideOnMobile: true
    },
    {
        pathname: ClientRoutes.SMART,
        title: 'Dark Pool',
        IconComponent: SmartIcon,
        order: 4
    },
    {
        pathname: ClientRoutes.TRADES,
        title: 'Trades',
        IconComponent: TradesIcon,
        order: 5,
        // betaTest: true,
        betaIcon: true,
        hideOnMobile: true
    },
    {
        pathname: ClientRoutes.HELP,
        title: 'Help',
        IconComponent: InfoIcon,
        order: 5
    },
    {
        pathname: ClientRoutes.ACCOUNT,
        title: 'Account',
        IconComponent: AccountIcon,
        childUrls: [TAB_MENU.Upgrade],
        order: 7
    }
];

function Tabbar({ isVisualizer }: { isVisualizer?: boolean }) {
    const [activeTab, setActiveTab] = useAtom(activeTabAtom);
    const { session } = useSession();
    const isMobilePhone = useIsMobilePhone();
    const router = useRouter();
    const [activeComponentTab, setActiveComponentTab] = useState<ComponentTabConfig['id'] | undefined>(undefined);
    const { data: updatesData } = useAtomValue(updatesDataQAtom);
    const { data: eventsData } = useAtomValue(importantUpcomingEventsDataQAtom);
    const viewedNotifications = useAtomValue(viewedNotificationsAtom);
    const [eventNotificationLastTimeViewed, setEventNotificationLastTimeViewed] = useAtom(
        eventNotificationLastTimeViewedAtom
    );
    const [isExpanded, setIsExpanded] = useAtom(isTabbarExpandedAtom);

    const showEventNotification = useMemo(() => {
        const localTime = moment().local().hour();

        if (
            localTime >= 8 &&
            (!eventNotificationLastTimeViewed || moment(eventNotificationLastTimeViewed).isBefore(moment(), 'days')) &&
            eventsData?.data.length
        ) {
            return true;
        } else {
            return false;
        }
    }, [eventNotificationLastTimeViewed, eventsData]);

    const newNotificationsAmount = useMemo(
        () => updatesData?.data.filter(({ id }) => !viewedNotifications.includes(id)).length ?? 0,
        [viewedNotifications, updatesData]
    );

    const componentConfig: Array<ComponentTabConfig> = useMemo(() => [], [newNotificationsAmount]);

    useEffect(() => {
        if (router.pathname === ClientRoutes.VISUALIZER) {
            setActiveTab(TAB_MENU.Visualizer);
        }
    }, [router.pathname]);

    const tabs = useMemo(
        () => [...routeConfig, ...componentConfig].sort((a, b) => a.order - b.order),
        [routeConfig, componentConfig]
    );

    const ComponentTab = useMemo(
        () => componentConfig.find(({ id }) => id === activeComponentTab)?.Component,
        [activeComponentTab, componentConfig]
    );

    return (
        <Fragment>
            {isMobilePhone && !!session && (
                <div className="fixed left-0 right-0 bottom-0 z-1000 py-2 px-4 bg-gray-800 border-t border-gray-700 pr-[75px]">
                    <div className="flex items-center justify-between">
                        {tabs.map((item) => {
                            const isRouteTab = 'pathname' in item;
                            const isActive =
                                (isRouteTab
                                    ? router.pathname === item.pathname && !activeComponentTab
                                    : activeComponentTab === item.id) || !!item.childUrls?.includes(activeTab);

                            return (
                                !item.hide &&
                                !item.hideOnMobile &&
                                (item.betaTest ? !!session.user?.flags?.beta : true) && (
                                    <Link
                                        href={isRouteTab ? item.pathname : item.id}
                                        key={isRouteTab ? item.pathname : item.id}
                                        onClick={(e) => {
                                            if (!isRouteTab) {
                                                e.preventDefault();
                                                setActiveComponentTab(item.id);
                                            } else {
                                                setActiveComponentTab(undefined);
                                            }
                                        }}
                                    >
                                        <div className="flex-auto h-[52px] flex justify-center">
                                            <div
                                                className="group v-flex items-center justify-center text-gray-500 data-active:text-white relative"
                                                data-active={isActive || undefined}
                                            >
                                                <span className="min-w-8 min-h-8 bg-gray-900 rounded-lg flex justify-center items-center">
                                                    <item.IconComponent className="w-4 h-4 fill-gray-500 group-data-active:fill-white" />
                                                </span>
                                                {item.betaIcon && (
                                                    <span className="absolute -top-2 -right-1.5 text-[8px] bg-branding-blue/10 px-2.5 py-0.5 rounded-3xl font-semibold text-white">
                                                        BETA
                                                    </span>
                                                )}
                                                <span className="text-[10px] font-semibold whitespace-nowrap">
                                                    {item.title}
                                                </span>
                                            </div>
                                        </div>
                                    </Link>
                                )
                            );
                        })}
                    </div>
                    <span className="h-[var(--sab)]" />
                </div>
            )}
            {!isMobilePhone && !!session && (
                <nav
                    className="tabbar-container group v-flex p-2 bg-gray-800 w-[56px] border-l border-gray-700 fixed right-0 top-0 h-screen items-end z-1000 transition-all duration-300 data-expanded:w-[200px] data-visualizer:border-none"
                    data-expanded={isExpanded || undefined}
                    data-visualizer={isVisualizer || undefined}
                    onMouseEnter={(e) => {
                        const hasNotificationTooltipParent = (element: HTMLElement | null): boolean => {
                            if (!element) return false;
                            if (element.classList.contains('notification-tooltip')) return true;
                            return hasNotificationTooltipParent(element.parentElement);
                        };
                        if (!hasNotificationTooltipParent(e.target as HTMLElement)) {
                            setIsExpanded(true);
                        }
                    }}
                    onMouseLeave={() => {
                        if (!activeComponentTab) {
                            setIsExpanded(false);
                        }
                    }}
                >
                    <div
                        className="flex items-center justify-end pt-3 gap-2 pb-4 relative mb-4 cursor-pointer min-w-[40px]"
                        onClick={() => {
                            setActiveComponentTab(activeComponentTab !== 'updates' ? 'updates' : undefined);
                            setEventNotificationLastTimeViewed(moment().format('YYYY-MM-DD'));
                            setIsExpanded(false);
                        }}
                    >
                        <span className="font-semibold text-sm whitespace-nowrap text-white group-data-expanded:fade-in group-data-expanded:animate-in not-group-data-expanded:hidden">
                            TradeVision
                        </span>
                        <TabbarLogo className="w-10 h-10 hover:opacity-85 active:opacity-75" />
                        {!!newNotificationsAmount && <CountAdornment count={newNotificationsAmount} />}
                        {activeComponentTab === 'updates' && (
                            <UpdatesComponent setActiveComponentTab={setActiveComponentTab} />
                        )}
                    </div>
                    <NotificationTooltip
                        eventsData={eventsData}
                        showEventNotification={showEventNotification}
                        newNotificationsAmount={newNotificationsAmount}
                        onUpdatesTooltipClick={() => {
                            setActiveComponentTab(activeComponentTab !== 'updates' ? 'updates' : undefined);
                            setEventNotificationLastTimeViewed(moment().format('YYYY-MM-DD'));
                        }}
                    />
                    <div className="w-full v-flex gap-2">
                        {tabs.map((item) => {
                            const isRouteTab = 'pathname' in item;
                            const isComponentTab = 'id' in item;
                            const isActive =
                                (isRouteTab
                                    ? router.pathname === item.pathname && !activeComponentTab
                                    : activeComponentTab === item.id) || !!item.childUrls?.includes(activeTab);

                            return (
                                !item.hide &&
                                (item.betaTest ? !!session.user?.flags?.beta : true) && (
                                    <Link
                                        className="block w-full flex-auto relative nth-last-2:mt-2 nth-last-2:border-t nth-last-2:border-gray-700 nth-last-2:pt-4"
                                        key={isRouteTab ? item.pathname : item.id}
                                        href={isRouteTab ? item.pathname : item.id}
                                        onClick={(e) => {
                                            if (!isRouteTab) {
                                                e.preventDefault();
                                                setActiveComponentTab(isActive ? undefined : item.id);
                                            } else {
                                                setActiveComponentTab(undefined);
                                            }
                                            setIsExpanded(false);
                                        }}
                                    >
                                        <div
                                            className="group flex items-center justify-end gap-1.5 w-full cursor-pointer select-none whitespace-nowrap text-gray-500 relative hover:text-white data-active:text-white"
                                            data-active={isActive || undefined}
                                        >
                                            <span className="font-semibold text-xs whitespace-nowrap group-data-expanded:fade-in group-data-expanded:animate-in not-group-data-expanded:hidden transition-opacity group-hover:transition-none duration-400">
                                                {item.title}
                                            </span>
                                            <span className="min-w-10 min-h-10 bg-gray-900 rounded-xl flex justify-center items-center">
                                                <item.IconComponent className="w-5 h-5 fill-gray-500 group-data-active:fill-white" />
                                            </span>
                                            {item.betaIcon && (
                                                <span className="absolute -top-2 -right-1.5 text-[8px] bg-branding-blue/10 px-2.5 py-0.5 rounded-3xl font-semibold text-white">
                                                    BETA
                                                </span>
                                            )}
                                        </div>
                                        {isVisualizer && (isRouteTab ? item.pathname : item.id) === '/visualizer' && (
                                            <VisualizerControls />
                                        )}
                                        {isComponentTab && item.renderAdornment?.()}
                                        {isComponentTab && item.renderTooltip?.()}
                                    </Link>
                                )
                            );
                        })}
                    </div>
                </nav>
            )}
            {ComponentTab}
        </Fragment>
    );
}

export default Tabbar;
