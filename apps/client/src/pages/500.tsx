import { FC, useEffect } from 'react';
import Page from '@optionswatch/client/components/layout/page';
import Link from 'next/link';
import { ClientRoutes } from '@optionswatch/common';
import * as Sentry from '@sentry/nextjs';
import { useSession } from '../context/SessionProvider';
import { Rabbit } from 'lucide-react';
import { Spinner, TWButton } from '../ui';

const InternalServerError: FC<{ eventId: string }> = ({ eventId }) => {
    const { authStatus, session } = useSession();

    useEffect(() => {
        if (session) {
            Sentry.setUser(session.user as Sentry.User);
            Sentry.captureMessage('APP CRASH', { extra: { test: Sentry.getCurrentScope(), eventId } });
        }
    }, [session]);

    const isAuth = authStatus !== 'unauthenticated';

    if (authStatus == 'loading')
        return (
            <div className="flex bg-gray-950 items-center justify-center w-full h-full">
                <Spinner />
            </div>
        );

    return (
        <Page
            title="Internal Server Error | TradeVision"
            className="w-full h-full bg-gray-950 v-flex items-center justify-center gap-8 pb-28 font-rethink-sans"
        >
            <Rabbit className="w-7 h-7" />
            <div className="v-flex items-center gap-4">
                <span className="text-5xl font-semibold max-md:text-4xl">Oops!</span>
                <span className="mb-5 text-gray-500 max-w-[500px] text-center max-md:text-sm">
                    Sorry, something went wrong on our end. Try to refresh this page or feel free to contact us if the
                    problem persists.
                </span>
            </div>
            <Link href={ClientRoutes.BASE_URL}>
                <TWButton variant="primaryNew" className="py-3 px-6 -mt-3 font-semibold">
                    {isAuth ? 'Go to Screener' : 'Go to homepage'}
                </TWButton>
            </Link>
        </Page>
    );
};

export default InternalServerError;
