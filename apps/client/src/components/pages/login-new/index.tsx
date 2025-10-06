import Link from 'next/link';
import { useCallback, useEffect } from 'react';
import { ReactComponent as LogoNew } from '../../../../public/logo-new.svg';

import LoggedInAs from '@optionswatch/client/components/common/logged-in-as';
import { AuthMethods } from '@optionswatch/client/constants/firebaseConstants';
import { useAuth } from '@optionswatch/client/hooks/useFirebaseAuth';
import { isUserCreated } from '@optionswatch/client/utils/firebaseUtils';
import { ClientRoutes } from '@optionswatch/common';
import { UserCredential } from 'firebase/auth';
import Cookies from 'js-cookie';
import { ArrowRight, Info } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { TWButton } from '../../../ui/button';
import LoginForm from './login-form/login-form';

type ViewType = 'oauth' | 'credentials';

const isViewType = (view: any): view is ViewType => ['oauth', 'credentials'].includes(view);

const LoginNew = () => {
    const router = useRouter();
    const [view, setView] = useState<ViewType>('oauth');
    const [firebaseError, setFirebaseError] = useState('');
    const { signInWithGoogle, signInWithAzure } = useAuth();

    const callbackUrl = ClientRoutes.BASE_URL;

    const onSignInComplete = (isSignInWithCreds = false, data?: UserCredential) => {
        if (isSignInWithCreds) {
            Cookies.set('authMethod', AuthMethods.signInWithProvider);
        } else if (isUserCreated(data?.user?.metadata)) {
            Cookies.set('authMethod', AuthMethods.signUpWithProvider);
        }
        window.location.href = callbackUrl;
    };

    useEffect(() => {
        if (isViewType(router.query.view)) {
            setView(router.query.view);
        }
    }, [router.query]);

    const setCustomError = useCallback((error: string) => {
        setFirebaseError(error);
        setView('oauth');
    }, []);

    const isFirebaseError = !!firebaseError;

    return (
        <div className="w-full h-full bg-palette-black flex flex-col fixed top-0 left-0 md:bg-[url('/new-landing-bg.svg')] bg-bottom bg-no-repeat">
            <div className="flex w-full justify-between items-center p-4">
                <Link href="/">
                    <LogoNew />
                </Link>
                <LoggedInAs />
            </div>
            <div className="flex flex-1 flex-col justify-center items-center w-full">
                <div className="text-center flex flex-col items-center md:px-12 px-4 py-8 w-full h-full max-w-[480px] max-h-[640px] md:backdrop-blur-2xl rounded-4xl md:border border-white/4">
                    {view === 'oauth' && (
                        <>
                            {isFirebaseError && <Info className="w-10 h-10" />}
                            <h1 className="text-4xl font-bold">{isFirebaseError ? 'Whoops' : 'Welcome back'}</h1>
                            <p className="text-sm text-palette-gray-400 mt-2">
                                {isFirebaseError ? firebaseError : 'Sign in to your account'}
                            </p>
                            <div className="flex flex-col gap-4 mt-8 w-full">
                                <TWButton
                                    onClick={async () => {
                                        setFirebaseError('');
                                        const data = await signInWithGoogle();
                                        onSignInComplete(false, data);
                                    }}
                                    variant="secondaryNew"
                                    className="rounded-full pl-2 font-medium md:border-none border border-gray-700"
                                >
                                    <div className="p-2 rounded-full bg-palette-gray-700">
                                        <Image priority src="/images/google.svg" alt="Google" width={16} height={16} />
                                    </div>
                                    Continue with Google
                                    <ArrowRight className="w-4 h-4 text-palette-gray-500 ml-auto" />
                                </TWButton>
                                <TWButton
                                    onClick={async () => {
                                        setFirebaseError('');
                                        const data = await signInWithAzure();
                                        onSignInComplete(false, data);
                                    }}
                                    variant="secondaryNew"
                                    className="rounded-full pl-2 font-medium md:border-none border border-gray-700"
                                >
                                    <div className="p-2 rounded-full bg-palette-gray-700">
                                        <Image priority src="/images/ms.svg" alt="Microsoft" width={16} height={16} />
                                    </div>
                                    Continue with Microsoft
                                    <ArrowRight className="w-4 h-4 text-palette-gray-500 ml-auto" />
                                </TWButton>
                                <div className="text-palette-gray-400 text-sm">OR</div>
                                <TWButton
                                    onClick={() => {
                                        setFirebaseError('');
                                        setView('credentials');
                                    }}
                                    variant="secondaryNew"
                                    className="rounded-full pl-2 font-medium md:border-none border border-gray-700"
                                >
                                    <div className="p-2 rounded-full bg-palette-gray-700">
                                        <Image
                                            priority
                                            src="/images/mail-outline.svg"
                                            alt="Mail"
                                            width={16}
                                            height={16}
                                        />
                                    </div>
                                    Continue with email
                                    <ArrowRight className="w-4 h-4 text-palette-gray-500 ml-auto" />
                                </TWButton>
                            </div>
                            <p className="text-xs text-palette-gray-400 mt-auto">
                                By continuing, you agree to Tradevision’s{' '}
                                <Link target="_blank" href={ClientRoutes.TERMS_OF_SERVICE}>
                                    <b>Terms of Service</b>
                                </Link>
                                 and 
                                <Link target="_blank" href={ClientRoutes.PRIVACY_POLICY}>
                                    <b>Privacy Policy</b>
                                </Link>
                                , and to receive emails with updates.
                            </p>
                        </>
                    )}
                    {view === 'credentials' && (
                        <>
                            <h1 className="text-4xl font-bold">Welcome back</h1>
                            <p className="text-sm text-palette-gray-400">
                                {router.query.token
                                    ? 'Sign in to verify your e-mail'
                                    : 'Sign in to your account by e-mail'}
                            </p>
                            <LoginForm setCustomError={setCustomError} onSuccess={onSignInComplete} />
                            <div className="text-palette-gray-400 text-sm my-4">OR</div>
                            <TWButton
                                onClick={() => {
                                    setFirebaseError('');
                                    setView('oauth');
                                }}
                                variant="secondaryNew"
                                size={'lg'}
                                className="w-full"
                            >
                                Single sign-on (SSO)
                            </TWButton>
                            <p className="text-xs text-palette-gray-400 mt-auto">
                                Can&apos;t log in?{' '}
                                <Link href={ClientRoutes.RESET_PASSWORD}>
                                    <b className="text-palette-blue-400 cursor-pointer">Reset password</b>
                                </Link>
                                <br />
                                By continuing, you agree to Tradevision’s{' '}
                                <Link target="_blank" href={ClientRoutes.TERMS_OF_SERVICE}>
                                    <b>Terms of Service</b>
                                </Link>
                                 and 
                                <Link target="_blank" href={ClientRoutes.PRIVACY_POLICY}>
                                    <b>Privacy Policy</b>
                                </Link>
                                , and to receive emails with updates.
                            </p>
                        </>
                    )}
                </div>
            </div>
            <div className="text-xs text-palette-gray-500 mt-auto mx-auto mb-4">© 2025 AceTrader, Inc.</div>
        </div>
    );
};

export default LoginNew;
