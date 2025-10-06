import Page from '@optionswatch/client/components/layout/page';
import { ClientRoutes } from '@optionswatch/common';
import Link from 'next/link';
import { useSession } from '../context/SessionProvider';
import { Spinner, TWButton } from '../ui';
import { Bird } from 'lucide-react';

const NotFoundError = () => {
    const { authStatus } = useSession();

    const isAuth = authStatus !== 'unauthenticated';

    if (authStatus == 'loading')
        return (
            <div className="flex bg-gray-950 items-center justify-center w-full h-full">
                <Spinner />
            </div>
        );

    return (
        <Page
            title="Page Not Found | TradeVision"
            className="w-full h-full bg-gray-950 v-flex items-center justify-center gap-8 pb-28 font-rethink-sans"
        >
            <Bird className="w-7 h-7" />
            <div className="v-flex items-center gap-4">
                <span className="text-5xl font-semibold max-md:text-4xl">Page not found</span>
                <span className="mb-5 text-gray-500 max-md:text-sm">
                    We can&apos;t find the page you&apos;re looking for.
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

export default NotFoundError;
