import React, { Dispatch, forwardRef, ReactNode, SetStateAction, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useInView } from 'react-intersection-observer';
import { useAtom } from 'jotai';

import { Update } from '@optionswatch/common';
import { viewedNotificationsAtom } from '@optionswatch/client/atom/global/updates';
import { ComponentTabConfig } from '..';

import { TWButton } from '@optionswatch/client/ui';

interface IProps extends Omit<Update, 'subtitle'> {
    subtitle: string | ReactNode;
    setActiveComponentTab: Dispatch<SetStateAction<ComponentTabConfig['id'] | undefined>>;
    setOpenedItemId: Dispatch<SetStateAction<Update['id'] | undefined>>;
}

export const UpdateCard = forwardRef<HTMLDivElement, IProps>(
    (
        {
            id,
            image_url,
            title,
            subtitle,
            button_1_text,
            button_1_link,
            button_2_text,
            setActiveComponentTab,
            setOpenedItemId
        }: IProps,
        outsideRef
    ) => {
        const { ref, inView } = useInView({
            threshold: 0.5
        });
        const [viewedNotifications, setViewedNotifications] = useAtom(viewedNotificationsAtom);
        const [isImageLoaded, setIsImageLoaded] = useState(false);

        useEffect(() => {
            // if card is in viewport and this notification has not yet been viewed and if card has image loaded
            // then mark this notification as read
            if (inView && !viewedNotifications.includes(id) && (image_url ? isImageLoaded : true)) {
                setViewedNotifications([...viewedNotifications, id]);
            }
        }, [inView, id, viewedNotifications, isImageLoaded, image_url]);

        return (
            <div
                className="v-flex gap-4 w-full h-full p-4 rounded-2xl bg-gray-700/50 cursor-pointer transition-all duration-150 hover:opacity-80"
                onClick={() => setOpenedItemId(id)}
                ref={ref}
            >
                {image_url && (
                    <Image
                        src={image_url}
                        alt={title}
                        width={0}
                        height={0}
                        priority
                        sizes="100vw"
                        onLoad={() => setIsImageLoaded(true)}
                        loader={({ src }) => src}
                        className="rounded-lg w-full h-auto"
                    />
                )}
                <div className="v-flex gap-1" ref={outsideRef}>
                    <span className="font-semibold">{title}</span>
                    {typeof subtitle === 'string' ? (
                        <span className="text-gray-500 text-xs">{subtitle}</span>
                    ) : (
                        subtitle
                    )}
                </div>
                <div className="flex gap-3">
                    {button_1_text && button_1_link && (
                        <Link
                            href={button_1_link}
                            target="_blank"
                            onClick={() => {
                                setActiveComponentTab(undefined);
                            }}
                        >
                            <TWButton variant="primaryNew" className="text-xs py-2 px-3">
                                {button_1_text}
                            </TWButton>
                        </Link>
                    )}
                    {button_2_text && (
                        <TWButton
                            variant="ghost"
                            onClick={() => setOpenedItemId(id)}
                            className="text-xs text-branding-blue"
                        >
                            {button_2_text}
                        </TWButton>
                    )}
                </div>
            </div>
        );
    }
);

UpdateCard.displayName = 'UpdateCard';
