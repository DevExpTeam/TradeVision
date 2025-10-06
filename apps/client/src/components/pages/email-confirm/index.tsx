import LoggedInAs from '@optionswatch/client/components/common/logged-in-as';
import PageLoader from '@optionswatch/client/components/common/page-loader';
import { useSession } from '@optionswatch/client/context/SessionProvider';
import { useAuth } from '@optionswatch/client/hooks/useFirebaseAuth';
import { TWButton } from '@optionswatch/client/ui';
import { ClientRoutes, EmailTokenExpires, ServerEndpoint } from '@optionswatch/common';
import { callApi, getEndpointUrl } from '@optionswatch/utils';
import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { ReactComponent as Logo } from '../../../../public/logo.svg';

const EmailConfirm = ({ success }: { success: boolean }) => {
    const [view, setView] = useState<'inbox' | 'send-email' | null>(null);
    const [error, setError] = useState<string | null>(null);
    const { session, authStatus, authSessionToken, isFbSession } = useSession();
    const user = session?.user;
    const router = useRouter();

    const { signOutUser } = useAuth();

    const sendEmail = async () => {
        const { data } = await callApi<{ success: boolean; message?: string }>({
            url: getEndpointUrl({
                endpoint: ServerEndpoint.SEND_CONFIRM_EMAIL_EMAIL
            }),
            method: 'POST',
            requireAuth: true,
            bearerToken: authSessionToken
        });

        if (data?.success) {
            setView('inbox');
        } else {
            setError(data?.message ?? 'Something went wrong');
        }
    };

    useEffect(() => {
        // if email was successfully verified we need to update session
        // to have `emailVerified` set in user object
        if (router.query?.email) {
            setView('inbox');
            return;
        }
        if (success && authStatus === 'authenticated') {
            const updateSessionAndRedirect = async () => {
                router.push(ClientRoutes.SURVEY);
            };
            updateSessionAndRedirect();
            return;
        }
        if (authStatus === 'authenticated') {
            const showSendEmailButton =
                Math.floor(Date.now() / 1000) - (user?.createdAt as number) > EmailTokenExpires.BASE / 1000; // if token is expired we show send email button

            if (showSendEmailButton) {
                setView('send-email');
            } else {
                setView('inbox');
            }
        }
    }, [authStatus, success]);

    const handleLogout = async () => {
        if (isFbSession) {
            await signOutUser();
        }
        router.push(ClientRoutes.SIGN_UP);
    };

    if (authStatus !== 'authenticated' || !view) return <PageLoader />;

    return (
        <div className="bg-gray-950 fixed top-0 left-0 w-full h-full overflow-y-auto v-flex">
            <div className="flex w-full justify-between items-center p-4 max-md:text-sm">
                <Link href="/">
                    <Logo />
                </Link>
                <LoggedInAs />
            </div>
            <div className="v-flex flex-1 justify-center items-center w-full">
                <div className="text-center v-flex rounded-4xl bg-gray-900/80 border px-14 border-gray-700 pb-8 relative items-center pt-12 w-[480px] max-w-full flex-1 h-full max-h-[640px] max-md:mt-0 max-md:border-none max-md:max-h-full max-md:bg-transparent">
                    {view === 'send-email' && (
                        <>
                            <Image
                                priority
                                src="/images/confirm-email.svg"
                                alt="Confirm email"
                                width={72}
                                height={72}
                            />
                            <span className="text-4xl font-medium mt-6 mb-2">Confirm email</span>

                            <span className="text-sm text-gray-500">
                                Please confirm your email address <b className="text-white">{user?.email}</b>
                                <br />
                                Without confirmation, you won&apos;t be able to use our service.
                            </span>
                            {!!error && (
                                <div className="p-4 w-full border border-negative rounded-xl text-left text-negative text-xs">
                                    {error}
                                </div>
                            )}
                            <TWButton variant="primaryNew" onClick={sendEmail} className="px-20 py-4 mt-8">
                                Send email
                            </TWButton>
                            <span className="text-xs text-gray-500 mt-auto">
                                By continuing, you agree to Tradevision’s{' '}
                                <Link target="_blank" href={ClientRoutes.TERMS_OF_SERVICE}>
                                    <b>Terms of Service</b>
                                </Link>
                                 and 
                                <Link target="_blank" href={ClientRoutes.PRIVACY_POLICY}>
                                    <b>Privacy Policy</b>
                                </Link>
                                , and to receive emails with updates.
                            </span>
                        </>
                    )}
                    {view === 'inbox' && (
                        <>
                            <Image priority src="/images/inbox.svg" alt="Check inbox" width={72} height={72} />
                            <span className="mt-6 mb-2 text-4xl font-medium">Check your inbox</span>
                            <span className="text-gray-500 text-sm">
                                We&apos;ve sent you a magic button to{' '}
                                <b className="text-white">{router.query?.email || user?.email}</b>
                                <br />
                                Please click the button to confirm your address.
                            </span>
                            <div className="v-flex gap-3 mt-8 w-full max-w-[360px] max-md:max-w-full">
                                <TWButton
                                    className="justify-start py-2 bg-gray-800 gap-6 px-2 hover:bg-gray-700 active:bg-gray-700/80 rounded-xl"
                                    onClick={() => window.open('https://mail.google.com/', '_blank')}
                                >
                                    <span className="bg-gray-700 p-2 w-8 h-8 inline-flex justify-center items-center rounded-lg">
                                        <Image priority src="/images/gmail.svg" alt="Gmail" width={16} height={12} />
                                    </span>
                                    Open Gmail
                                    <ArrowRight className="ml-auto w-5 h-5 stroke-gray-500" />
                                </TWButton>
                                <TWButton
                                    className="justify-start py-2 bg-gray-800 gap-6 px-2 hover:bg-gray-700 active:bg-gray-700/80 rounded-xl"
                                    onClick={() => window.open('https://outlook.live.com/', '_blank')}
                                >
                                    <span className="bg-gray-700 p-2 w-8 h-8 inline-flex justify-center items-center rounded-lg">
                                        <Image
                                            priority
                                            src="/images/outlook.svg"
                                            alt="Outlook"
                                            width={16}
                                            height={16}
                                        />
                                    </span>
                                    Open Outlook
                                    <ArrowRight className="ml-auto w-5 h-5 stroke-gray-500" />
                                </TWButton>
                                <TWButton
                                    className="justify-start py-2 bg-gray-800 gap-6 px-2 hover:bg-gray-700 active:bg-gray-700/80 rounded-xl"
                                    onClick={() => window.open('https://www.icloud.com/mail/', '_blank')}
                                >
                                    <span className="bg-gray-700 p-2 w-8 h-8 inline-flex justify-center items-center rounded-lg">
                                        <Image
                                            priority
                                            src="/images/icloud-mail.png"
                                            alt="iCloud mail"
                                            width={16}
                                            height={16}
                                            unoptimized
                                        />
                                    </span>
                                    Open iCloud Mail
                                    <ArrowRight className="ml-auto w-5 h-5 stroke-gray-500" />
                                </TWButton>
                            </div>
                            <span className="mt-auto text-gray-500 text-xs">
                                Can’t see the email? Please check the spam folder.
                                <br />
                                Wrong email?{' '}
                                <Link
                                    onClick={handleLogout}
                                    href={
                                        isFbSession
                                            ? '#'
                                            : {
                                                  pathname: ClientRoutes.SIGN_UP,
                                                  query: {
                                                      view: 'credentials'
                                                  }
                                              }
                                    }
                                >
                                    <b className="text-branding-blue-light cursor-pointer">
                                        Please re-enter your address
                                    </b>
                                </Link>
                            </span>
                        </>
                    )}
                </div>
            </div>
            <span className="text-center text-xs p-4 text-gray-500">© 2025 AceTrader, Inc.</span>
        </div>
    );
};

export default EmailConfirm;
