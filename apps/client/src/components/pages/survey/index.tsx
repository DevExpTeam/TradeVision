import Link from 'next/link';
import { ReactComponent as LogoNew } from '../../../../public/logo-new.svg';

import LoggedInAs from '@optionswatch/client/components/common/logged-in-as';
import { useSession } from '@optionswatch/client/context/SessionProvider';
import { ClientRoutes } from '@optionswatch/common';
import { useRouter } from 'next/router';
import { Spinner } from '../../../ui';
import SurveyForm from './survey-form';

const Survey = () => {
    const router = useRouter();

    const { session, authStatus } = useSession();

    if (authStatus !== 'authenticated' || !!session?.user?.surveyData)
        return (
            <div className="flex w-full h-full justify-center items-center">
                <Spinner />
            </div>
        );

    return (
        <div className="w-full h-full bg-palette-black flex flex-col">
            <div className="flex w-full justify-between items-center p-4">
                <Link href="/">
                    <LogoNew />
                </Link>
                <LoggedInAs />
            </div>
            <div className="flex flex-1 justify-center items-center text-center w-full">
                <div className="flex flex-col items-center w-full px-4">
                    <h1 className="md:text-4xl text-3xl font-bold">Let&apos;s get acquainted!</h1>
                    <p className="text-sm text-palette-gray-400 mt-2">
                        Answer some questions for a faster, easier setup.
                        <br />
                        We&apos;ll help you based on your trading needs.
                    </p>
                    <SurveyForm onSuccess={() => router.push(ClientRoutes.UPGRADE)} />
                </div>
            </div>
            <div className="text-xs text-palette-gray-500 mt-auto mx-auto mb-4">
                © 2025 AceTrader, Inc. •{' '}
                <Link target="_blank" href={ClientRoutes.TERMS_OF_SERVICE}>
                    Terms of Service
                </Link>{' '}
                and{' '}
                <Link target="_blank" href={ClientRoutes.TERMS_OF_SERVICE}>
                    Privacy Policy
                </Link>
            </div>
        </div>
    );
};

export default Survey;
