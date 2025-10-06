import { FC, useMemo } from 'react';
import { useAtom, useSetAtom } from 'jotai';
import moment from 'moment';
import ReactCountryFlag from 'react-country-flag';

import {
    eventNotificationLastTimeViewedAtom,
    eventNotificationTooltipClosedAtom
} from '@optionswatch/client/atom/global/updates';
import { EconomicsRecord } from '@optionswatch/common';

import { isTabbarExpandedAtom } from '@optionswatch/client/atom/global';
import { X } from 'lucide-react';
import { TWButton } from '@optionswatch/client/ui';

interface IProps {
    showEventNotification: boolean;
    eventsData: { data: Array<EconomicsRecord>; count: number } | undefined;
    newNotificationsAmount: number;
    onUpdatesTooltipClick: () => void;
}

export const NotificationTooltip: FC<IProps> = ({
    showEventNotification,
    eventsData,
    newNotificationsAmount,
    onUpdatesTooltipClick
}) => {
    const setEventNotificationLastTimeViewed = useSetAtom(eventNotificationLastTimeViewedAtom);
    const setIsExpanded = useSetAtom(isTabbarExpandedAtom);

    const [eventNotificationTooltipClosed] = useAtom(eventNotificationTooltipClosedAtom);

    const TooltipContent = useMemo(() => {
        // const eventName = eventsData?.data?.length && sample(eventsData.data)?.event;
        const eventName = eventsData?.data?.[0]?.event;

        const eventsContent =
            (!eventNotificationTooltipClosed || moment(eventNotificationTooltipClosed).isBefore(moment(), 'days')) &&
            showEventNotification &&
            eventName ? (
                <>
                    <span className="flex items-center text-xs font-semibold whitespace-nowrap gap-1 mb-2">
                        <ReactCountryFlag countryCode="US" svg />
                        {` US economic events this week 🔔`}
                        <TWButton
                            variant="ghost"
                            className="p-0 px-1"
                            onClick={(e) => {
                                e.stopPropagation();
                                setEventNotificationLastTimeViewed(moment().format('YYYY-MM-DD'));
                            }}
                        >
                            <X className="w-4 h-4 stroke-gray-500" />
                        </TWButton>
                    </span>
                    <span className="text-xs block">
                        {`${eventName}`} & more ... <br />
                        Click <b>here</b> to see all upcoming events
                    </span>
                </>
            ) : null;
        const updatesContent =
            ((!eventNotificationTooltipClosed || moment(eventNotificationTooltipClosed).isBefore(moment(), 'days')) &&
                newNotificationsAmount !== 0 && (
                    <>
                        <span className="text-xs font-semibold pr-4 whitespace-nowrap">
                            Looks like you missed something 🤔
                        </span>
                        <span className="text-xs whitespace-nowrap">
                            Click <b>here</b> to see the latest updates!
                        </span>
                    </>
                )) ||
            null;

        if (eventsContent) {
            return eventsContent;
        } else {
            return updatesContent;
        }
    }, [eventsData, newNotificationsAmount, showEventNotification, eventNotificationTooltipClosed]);

    return (
        TooltipContent && (
            <div
                className="notification-tooltip absolute right-full mr-2 bg-gray-800 rounded-xl p-3 max-w-[320px] max-h-[200px] z-500 cursor-pointer"
                onClick={onUpdatesTooltipClick}
                onMouseLeave={(e) => {
                    if ((e.relatedTarget as HTMLElement)?.classList?.contains('tabbar-container')) {
                        setIsExpanded(true);
                    }
                }}
            >
                {TooltipContent}
            </div>
        )
    );
};
