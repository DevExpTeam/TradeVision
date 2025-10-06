import Link from 'next/link';

import { ClientRoutes } from '@optionswatch/common';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { ReactComponent as LogoNew } from '../../../../public/logo-new.svg';
import CodeForm from './code-form';
import EmailForm from './email-form';
import PasswordForm from './password-form';

const ResetPassword = () => {
    const router = useRouter();
    const [view, setView] = useState<'email' | 'code' | 'password'>('email');

    const [email, setEmail] = useState<string>('');
    const [code, setCode] = useState<string>('');

    return (
        <div className="w-full h-full bg-palette-black flex flex-col fixed top-0 left-0 md:bg-[url('/new-landing-bg.svg')] bg-bottom">
            <div className="flex w-full justify-between items-center p-4">
                <Link href="/">
                    <LogoNew />
                </Link>
                <Link href={ClientRoutes.SIGN_IN}>Sign in</Link>
            </div>
            <div className="flex flex-1 flex-col justify-center items-center w-full">
                <div className="text-center flex flex-col items-center md:px-12 px-4 py-8 w-full h-full max-w-[480px] max-h-[640px] md:backdrop-blur-2xl rounded-4xl md:border border-white/4">
                    {view === 'email' && (
                        <>
                            <h1 className="text-4xl font-bold">Reset password</h1>
                            <p className="text-sm text-palette-gray-400 mt-2">
                                Enter the email address used to create your Tradevision account and we&apos;ll send you
                                a code to reset your password
                            </p>
                            <EmailForm
                                onSuccess={(v: string) => {
                                    setEmail(v);
                                    setView('code');
                                }}
                            />
                            <p className="text-xs text-palette-gray-500 mt-auto mx-auto mb-4">
                                Can&apos;t reset password?{' '}
                                <a href="mailto:help@tradevision.io">
                                    <b className="text-palette-blue-400 cursor-pointer">Contact support</b>
                                </a>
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
                    {view === 'code' && (
                        <>
                            <h1 className="text-3xl font-bold">Enter verification code</h1>
                            <p className="text-sm text-palette-gray-400 mt-2">
                                You should have received your 6-digit verification code via text message at {email}.
                            </p>
                            <CodeForm
                                onSuccess={(v: string) => {
                                    setCode(v);
                                    setView('password');
                                }}
                                email={email}
                            />
                            <p className="text-xs text-palette-gray-500 mt-auto mx-auto">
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
                    {view === 'password' && (
                        <>
                            <h1 className="text-3xl font-bold">Set a new password</h1>
                            <p className="text-sm text-palette-gray-400 mt-2">
                                Please enter a new password for your account
                            </p>
                            <PasswordForm
                                email={email}
                                code={code}
                                onSuccess={() =>
                                    router.replace({
                                        pathname: ClientRoutes.SIGN_IN,
                                        query: { view: 'credentials' }
                                    })
                                }
                            />
                        </>
                    )}
                </div>
            </div>
            <div className="text-xs text-palette-gray-500 mt-auto mx-auto mb-4">© 2025 AceTrader, Inc.</div>
        </div>
    );
};

export default ResetPassword;
