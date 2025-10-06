import { Dispatch, FC, Fragment, SetStateAction, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useAtom, useAtomValue } from 'jotai';

import {
    rateUpdatesResourceMAtom,
    updatesDataQAtom,
    viewedNotificationsAtom
} from '@optionswatch/client/atom/global/updates';
import { ClientRoutes, Update } from '@optionswatch/common';

import { UpdateCard } from './UpdateCard';
import { EventsCard } from './EventsCard';

import { ComponentTabConfig } from '..';
import { importantUpcomingEventsDataQAtom } from '@optionswatch/client/atom/events';
import { useRouter } from 'next/router';
import { FeedbackCard } from './FeedbackCard';
import { isTabbarExpandedAtom } from '@optionswatch/client/atom/global';
import { ArrowDown, Bell, ChevronLeft } from 'lucide-react';
import { Spinner, TWButton, useToast } from '@optionswatch/client/ui';

interface IProps {
    setActiveComponentTab: Dispatch<SetStateAction<ComponentTabConfig['id'] | undefined>>;
}

export const UpdatesComponent: FC<IProps> = ({ setActiveComponentTab }) => {
    const { toast } = useToast();
    const [{ mutate: rateResource }] = useAtom(rateUpdatesResourceMAtom);
    const { data: updatesData, isLoading } = useAtomValue(updatesDataQAtom);
    const [isTabbarExpanded, setIsTabbarExpanded] = useAtom(isTabbarExpandedAtom);
    const [viewedNotifications, setViewedNotifications] = useAtom(viewedNotificationsAtom);
    const [showSnackbar, setShowSnackbar] = useState(false);
    const [openedItemId, setOpenedItemId] = useState<Update['id']>();
    const updatesCardRefs = useRef<{ [key: string]: HTMLElement }>({});
    const router = useRouter();

    const { data: eventsData, isLoading: eventsLoading } = useAtomValue(importantUpcomingEventsDataQAtom);

    const openedItem = useMemo(
        () => updatesData?.data.find(({ id }) => id === openedItemId),
        [updatesData, openedItemId]
    );

    const userHasUnreadUpdates = useMemo(
        () => updatesData && viewedNotifications.length !== updatesData.data.length,
        [viewedNotifications, updatesData]
    );

    const scrollToFirstUnreadUpdate = useCallback(() => {
        const firstUnreadId = updatesData?.data.find(({ id }) => !viewedNotifications.includes(id));

        if (firstUnreadId) {
            updatesCardRefs.current[firstUnreadId.id]?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [updatesData, updatesCardRefs, viewedNotifications]);

    const onRateResourceClick = useCallback((id, value) => {
        rateResource({
            id,
            is_it_helpful: value,
            onSuccess: () => {
                toast({
                    title: 'Submitted',
                    description: 'Thank you for your feedback!'
                });
                setShowSnackbar(true);
            }
        });
    }, []);

    useEffect(() => {
        if (updatesData) {
            setViewedNotifications(updatesData.data.map(({ id }) => id));
        }
    }, [updatesData]);

    return (
        <div
            className="fixed left-0 right-0 bottom-0 z-20000 w-[calc(100vw-56px)] data-expanded:w-[calc(100vw-200px)] h-screen flex justify-end bg-black/30 backdrop-blur-xs"
            onClick={() => {
                setActiveComponentTab(undefined);
                setIsTabbarExpanded(false);
            }}
            data-expanded={isTabbarExpanded || undefined}
        >
            <div
                className="h-full v-flex gap-4 p-6 pt-0 bg-gray-800 w-[380px] overflow-y-auto relative"
                onClick={(e) => e.stopPropagation()}
            >
                {isLoading || eventsLoading ? (
                    <Spinner className="m-auto" size={20} />
                ) : (
                    <>
                        <div className="pt-6  w-full z-10">
                            {openedItem || openedItemId === 'events' ? (
                                <TWButton
                                    className="text-xs px-2 pr-3 py-1.5 rounded-2xl gap-2"
                                    onClick={() => setOpenedItemId(undefined)}
                                >
                                    <ChevronLeft className="w-3 h-3 stroke-gray-500 stroke-3" /> Back
                                </TWButton>
                            ) : (
                                <FeedbackCard onClick={() => setActiveComponentTab(undefined)} />
                            )}
                        </div>

                        {openedItem ? (
                            <Fragment key={openedItem.id}>
                                {openedItem.image_url && (
                                    <Image
                                        src={openedItem.image_url}
                                        alt={openedItem.title}
                                        width={0}
                                        height={0}
                                        sizes="100vw"
                                        priority
                                        style={{ width: '100%', height: 'auto' }}
                                        loader={({ src }) => src}
                                    />
                                )}
                                <div className="v-flex gap-1">
                                    <span className="font-semibold line-clamp-2">{openedItem.title}</span>
                                    <span className="text-xs text-gray-500 line-clamp-3">{openedItem.subtitle}</span>
                                </div>
                                {openedItem.button_1_link && (
                                    <Link
                                        href={openedItem.button_1_link}
                                        target="_blank"
                                        onClick={() => {
                                            setActiveComponentTab(undefined);
                                        }}
                                    >
                                        <TWButton variant="primaryNew" className="text-xs py-2 px-3">
                                            {openedItem.button_1_text}
                                        </TWButton>
                                    </Link>
                                )}
                                <div className="v-flex p-3 gap-2 bg-gray-700/50 w-full rounded-lg mt-4">
                                    <span className="text-xs text-gray-500">Give feedback</span>
                                    <span className="text-sm font-medium">Was this resource helpful?</span>
                                    <div className="mt-2 gap-2 flex">
                                        <TWButton
                                            className="text-xs px-3 rounded-2xl"
                                            onClick={() => onRateResourceClick(openedItem.id, true)}
                                        >
                                            👍 {openedItem.is_it_helpful > 0 ? openedItem.is_it_helpful : ''}
                                        </TWButton>
                                        <TWButton
                                            className="text-xs px-3 rounded-2xl"
                                            onClick={() => onRateResourceClick(openedItem.id, false)}
                                        >
                                            👎 {openedItem.is_not_helpful > 0 ? openedItem.is_not_helpful : ''}
                                        </TWButton>
                                    </div>
                                </div>
                            </Fragment>
                        ) : (
                            <>
                                <Link
                                    href={ClientRoutes.EVENTS}
                                    key="events"
                                    onClick={() => {
                                        if (router.pathname === ClientRoutes.EVENTS) {
                                            setActiveComponentTab(undefined);
                                        }
                                    }}
                                >
                                    <EventsCard eventsToShow={eventsData?.data} />
                                </Link>
                                {updatesData?.data.length ? (
                                    updatesData.data.map((item) => (
                                        <UpdateCard
                                            key={item.id}
                                            ref={(el: HTMLElement | null) => {
                                                if (el) {
                                                    updatesCardRefs.current[item.id] = el;
                                                }
                                            }}
                                            {...item}
                                            setOpenedItemId={setOpenedItemId}
                                            setActiveComponentTab={setActiveComponentTab}
                                        />
                                    ))
                                ) : (
                                    <div className="v-flex gap-2 items-center m-auto">
                                        <div className="rounded-3xl bg-gray-900 flex items-center p-3.5 mb-2">
                                            <Bell className="stroke-gray-500 fill-gray-500 w-5 h-5" />
                                        </div>
                                        <span className="text-xl font-medium">No updates</span>
                                        <span className="text-xs text-gray-500">{`You don't have any updates yet.`}</span>
                                    </div>
                                )}
                            </>
                        )}
                    </>
                )}
                {userHasUnreadUpdates && !openedItemId && (
                    <TWButton
                        className="sticky bottom-0 mx-auto bg-white text-black text-xs hover:bg-white/80 gap-1 py-1.5 px-3 rounded-2xl"
                        onClick={scrollToFirstUnreadUpdate}
                    >
                        Unread Updates
                        <ArrowDown className="w-4 h-4" />
                    </TWButton>
                )}
            </div>
        </div>
    );
};
