import Link from 'next/link';
import { ReactComponent as LogoNew } from '../../../../public/logo-new.svg';

import { ClientRoutes } from '@optionswatch/common';
import AdminLoginForm from './login-form/login-form';

const LoginAdmin = () => {
    const callbackUrl = ClientRoutes.BASE_URL;

    const onCredentialsLoginSuccess = () => {
        window.location.href = callbackUrl;
    };

    return (
        <div className="w-full h-full bg-palette-black flex flex-col fixed top-0 left-0 md:bg-[url('/new-landing-bg.svg')] bg-bottom">
            <div className="flex w-full justify-between items-center p-4">
                <Link href="/">
                    <LogoNew />
                </Link>
            </div>
            <div className="flex flex-1 flex-col justify-center items-center w-full">
                <div className="text-center flex flex-col items-center md:px-12 px-4 py-8 w-full max-w-[480px] max-h-[640px] md:backdrop-blur-2xl rounded-4xl md:border border-white/4">
                    <h1 className="text-4xl font-bold">Welcome back</h1>
                    <p className="text-sm text-palette-gray-400 mt-2">
                        {'Sign in via the token'}
                    </p>
                    <AdminLoginForm onSuccess={onCredentialsLoginSuccess} />
                </div>
            </div>
        </div>
    );
};

export default LoginAdmin;
