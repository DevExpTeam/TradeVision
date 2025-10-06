import { useEffect, useState } from 'react';
import { getFbclidFromLocal, getFbpFromCookies, setFbclidToLocal } from '@optionswatch/client/utils/fbPixelUtils';
import { callApi, getEndpointUrl } from '@optionswatch/utils';
import { ServerEndpoint } from '@optionswatch/common';
import axios from 'axios';
import { useSession } from '../context/SessionProvider';

type FbPixelEvent = 'InitiateCheckout' | 'Survey' | 'TradesImport' | 'PageView';

export const useFbPixel = (isInitEvent = false) => {
    const { session } = useSession();
    const [dataInfo, setDataInfo] = useState<{ fbp: string; userIp: string; fbclid: string } | null>({
        fbp: '',
        userIp: '',
        fbclid: ''
    });
    const [isInitialized, setIsInitialized] = useState<boolean | null>(false);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const storedFbclid = getFbclidFromLocal();
            const storedFbp = getFbpFromCookies();

            axios
                .get('https://ipwho.is/')
                .then((response) => response?.data?.ip || null)
                .catch(() => null)
                .then((ip) => {
                    setDataInfo({ fbp: storedFbp || '', userIp: ip, fbclid: storedFbclid || '' });
                    setIsInitialized(true);
                });
        }
    }, []);

    useEffect(() => {
        if (isInitialized && isInitEvent) {
            const eventId = crypto.randomUUID();
            trackPixelEvent('PageView', eventId);
            trackConversionApi('PageView', eventId);
        }
    }, [isInitialized]);

    const trackConversionApi = async (eventName: string, eventId: string) => {
        const user = session?.user || null;
        const body = {
            eventName,
            user: { name: user?.name, email: user?.email, phone: user?.phone },
            fbclid: dataInfo?.fbclid || session?.user?.fbclid,
            fbp: dataInfo?.fbp || session?.user?.fbp,
            ip: dataInfo?.userIp,
            eventId
        };
        try {
            await callApi<{ data: { taxAmountToCollect: number }; success: boolean }>({
                url: getEndpointUrl({ endpoint: ServerEndpoint.TRACK_FACEBOOK_EVENT }),
                method: 'POST',
                body,
                requireAuth: false
            });
        } catch (error) {
            console.error(`Error tracking Conversion Api event: ${eventName}`, error);
        }
    };

    const trackPixelEvent = async (event: FbPixelEvent, eventId: string) => {
        try {
            if (typeof window !== 'undefined' && typeof window.fbq === 'function' && dataInfo?.fbclid) {
                window.fbq('track', event, { eventID: eventId });
            }
        } catch (error) {
            console.error(`Error tracking Facebook Pixel event: ${event}`, error);
        }
    };

    const trackEvent = async (event: FbPixelEvent) => {
        const eventId = crypto.randomUUID();
        if (!dataInfo?.fbclid && !session?.user?.fbclid) return;
        try {
            await Promise.allSettled([trackPixelEvent(event, eventId), trackConversionApi(event, eventId)]);
            if (event === 'InitiateCheckout') {
                setFbclidToLocal('');
            }
        } catch (error) {
            console.error(`Error tracking Facebook event: ${event}`, error);
        }
    };

    return { trackEvent, fbclid: dataInfo?.fbclid, fbp: dataInfo?.fbp };
};
