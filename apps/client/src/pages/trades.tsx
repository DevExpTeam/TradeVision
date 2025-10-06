import Page from '@optionswatch/client/components/layout/page';
import { useIsMobilePhone, usePageTitle } from '@optionswatch/client/hooks';

import Trades from '@optionswatch/client/components/pages/trades';
import MobilePlaceholder from '../components/common/mobile-placeholder';
import { useSession } from '../context/SessionProvider';
import { Spinner } from '../ui';

function TradesPage() {
    const { session, authStatus } = useSession();
    const isMobilePhone = useIsMobilePhone();
    const { title, metaDataTitle } = usePageTitle();

    return authStatus === 'loading' ? (
        <div className="flex items-center justify-center w-screen h-screen">
            <Spinner />
        </div>
    ) : (
        <Page title={title} metaDataTitle={metaDataTitle} isNotDisplayTabBar={isMobilePhone}>
            {isMobilePhone && !!session && <MobilePlaceholder />}
            {!isMobilePhone && !!session && <Trades />}
        </Page>
    );
}

TradesPage.requireAuth = true;

export default TradesPage;
