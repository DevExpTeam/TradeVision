import Page from '@optionswatch/client/components/layout/page';
import { Events } from '../components/pages/events';
import { usePageTitle } from '../hooks';
import { authAtom } from '../atom/global';
import { useAtomValue } from 'jotai';
import { useSession } from '../context/SessionProvider';
import { Spinner } from '../ui';
import { useMediaQuery } from '../hooks/use-media-query';

function EventsPage() {
    const { authStatus, session } = useSession();
    const auth = useAtomValue(authAtom);
    const { title, metaDataTitle } = usePageTitle();
    const isMobilePhone = useMediaQuery('(max-width: 599px)');

    return authStatus === 'loading' || auth.isLoading ? (
        <div className="flex items-center justify-center w-screen h-screen">
            <Spinner />
        </div>
    ) : (
        <Page title={title} metaDataTitle={metaDataTitle} isTable={true}>
            {isMobilePhone && !!session && (
                <div className="px-4 -mx-4 h-[calc(var(--win-inner-height)-52px-var(--sab))] max-h-[calc(var(--win-inner-height)-52px-var(--sab))] overflow-x-hidden overflow-y-scroll">
                    <Events />
                </div>
            )}
            {!isMobilePhone && !!session && <Events />}
        </Page>
    );
}

EventsPage.requireAuth = true;

export default EventsPage;
