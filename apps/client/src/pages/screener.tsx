import { useEffect } from 'react';
import { useAtomValue } from 'jotai';
import { useRouter } from 'next/router';

import Page from '@optionswatch/client/components/layout/page';
import { usePageTitle } from '@optionswatch/client/hooks';
import { authAtom, authSubscribedAtom } from '@optionswatch/client/atom/global';

import Screener from '@optionswatch/client/components/pages/screener';
import { SubscriptionBanner } from '../components/common/subscription-banner';
import { useSession } from '../context/SessionProvider';
import { Spinner, Toaster, useToast } from '../ui';
import { useMediaQuery } from '../hooks/use-media-query';

function ScreenerPage() {
    const { session, authStatus } = useSession();
    const { title, metaDataTitle } = usePageTitle();
    const isSubActive = useAtomValue(authSubscribedAtom);
    const auth = useAtomValue(authAtom);
    const router = useRouter();
    const isMobilePhone = useMediaQuery('(max-width: 599px)');

    const { toast } = useToast();

    useEffect(() => {
        if (router.query.message) {
            toast({
                title: '',
                description: router.query.message as string
            });
        }
    }, [router, toast]);

    return authStatus === 'loading' || auth.isLoading ? (
        <div className="flex items-center justify-center w-screen h-screen">
            <Spinner className="m-auto" />
        </div>
    ) : (
        <Page title={title} metaDataTitle={metaDataTitle} isTable={true}>
            {isMobilePhone && !!session && (
                <>
                    {!isSubActive && <SubscriptionBanner />}
                    <div className="px-4 -mx-4 h-[calc(var(--win-inner-height)-52px-var(--sab))] max-h-[calc(var(--win-inner-height)-52px-var(--sab))] overflow-x-hidden overflow-y-scroll">
                        <Screener />
                    </div>
                </>
            )}
            {!isMobilePhone && !!session && (
                <>
                    {!isSubActive && <SubscriptionBanner />}
                    <Screener />
                </>
            )}
            <Toaster />
        </Page>
    );
}

ScreenerPage.requireAuth = true;

export default ScreenerPage;
