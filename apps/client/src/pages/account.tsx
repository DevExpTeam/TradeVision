import Page from '@optionswatch/client/components/layout/page';
import { useIsMobilePhone, usePageTitle } from '@optionswatch/client/hooks';

import AccountPage from '@optionswatch/client/components/pages/account-draft/page';
import MobilePlaceholder from '../components/common/mobile-placeholder';
import { useSession } from '../context/SessionProvider';
import { Spinner } from '../ui';

const AccountDraftPage = () => {
    const { session, authStatus } = useSession();
    const isMobilePhone = useIsMobilePhone();
    const { title, metaDataTitle } = usePageTitle();

    return authStatus === 'loading' ? (
        <div className="flex justify-center items-center h-screen">
            <Spinner />
        </div>
    ) : (
        <Page title={title} metaDataTitle={metaDataTitle} isNotDisplayTabBar={isMobilePhone} scrollable>
            {isMobilePhone && !!session && <MobilePlaceholder />}
            {!isMobilePhone && !!session && <AccountPage />}
        </Page>
    );
};

AccountDraftPage.requireAuth = true;

export default AccountDraftPage;
