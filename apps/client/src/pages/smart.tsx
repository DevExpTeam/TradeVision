import { authSubscribedAtom } from '@optionswatch/client/atom/global';
import Page from '@optionswatch/client/components/layout/page';
import { useIsMobilePhone, usePageTitle } from '@optionswatch/client/hooks';
import { useAtomValue } from 'jotai';
import Smart from '@optionswatch/client/components/pages/smart';

import { SubscriptionBanner } from '../components/common/subscription-banner';
import { useSession } from '../context/SessionProvider';
import { Spinner } from '../ui';
import { useMediaQuery } from '../hooks/use-media-query';

function SmartPage() {
    const { session, authStatus } = useSession();
    const { title, metaDataTitle } = usePageTitle();
    const isSubActive = useAtomValue(authSubscribedAtom);
    const isMobilePhone = useMediaQuery('(max-width: 599px)');

    return authStatus === 'loading' ? (
        <div className="flex items-center justify-center w-screen h-screen">
            <Spinner />
        </div>
    ) : (
        <Page title={title} metaDataTitle={metaDataTitle} isTable={true}>
            {isMobilePhone && !!session && (
                <>
                    {!isSubActive && <SubscriptionBanner />}

                    <div className="px-4 -mx-4 h-[calc(var(--win-inner-height)-52px-var(--sab))] max-h-[calc(var(--win-inner-height)-52px-var(--sab))] overflow-x-hidden overflow-y-scroll">
                        <Smart />
                    </div>
                </>
            )}
            {!isMobilePhone && !!session && (
                <>
                    {!isSubActive && <SubscriptionBanner />}
                    <Smart />
                </>
            )}
        </Page>
    );
}

SmartPage.requireAuth = true;

export default SmartPage;
