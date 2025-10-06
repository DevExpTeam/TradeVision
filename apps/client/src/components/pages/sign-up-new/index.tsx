import Link from 'next/link';

import LoggedInAs from '@optionswatch/client/components/common/logged-in-as';
import { currentValidCouponName } from '@optionswatch/client/components/pages/upgrade/utils';
import { AuthMethods } from '@optionswatch/client/constants/firebaseConstants';
import { useAuth } from '@optionswatch/client/hooks/useFirebaseAuth';
import { isUserCreated } from '@optionswatch/client/utils/firebaseUtils';
import { ClientRoutes } from '@optionswatch/common';
import { UserCredential } from 'firebase/auth';
import Cookies from 'js-cookie';
import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { useEffect, useMemo, useState } from 'react';
import { ReactComponent as LogoNew } from '../../../../public/logo-new.svg';
import { TWButton } from '../../../ui';
import SignUpForm from './sign-up-form/sign-up-form';

type ViewType = 'oauth' | 'credentials';

const isViewType = (view: any): view is ViewType => ['oauth', 'credentials'].includes(view);

const SignUpNew = () => {
    const router = useRouter();
    const [view, setView] = useState<ViewType>('oauth');
    const callbackUrl = ClientRoutes.BASE_URL;
    const [couponData, setCouponData] = useState<{ couponCode: string; trialDay: string }>({
        couponCode: '',
        trialDay: ''
    });

    const { signInWithGoogle, signInWithAzure } = useAuth();

    useEffect(() => {
        window.rewardful('ready', () => {
            const referral = window.Rewardful.referral;
            localStorage.setItem('affiliateID', referral);
        });
    }, []);

    useEffect(() => {
        const { coupon } = router.query;

        if (coupon) {
            const cC = Array.isArray(coupon) ? coupon[0] : coupon;
            localStorage.setItem('coupon', cC);
        }
        setCouponData({ couponCode: currentValidCouponName()[0], trialDay: currentValidCouponName()[1] });

        if (isViewType(router.query.view)) {
            setView(router.query.view); // if user with not confirmed email clicks "Please re-enter your address" on email confirmation page, then the view will be set to 'credentials' to let user update email
        }
    }, [router.query]);

    const onSignUpComplete = (isSignUpCreds = false, data?: UserCredential) => {
        if (isSignUpCreds) {
            Cookies.set('authMethod', AuthMethods.signUpWithCreds);
        } else if (isUserCreated(data?.user?.metadata)) {
            Cookies.set('authMethod', AuthMethods.signUpWithProvider);
        }
        window.location.href = callbackUrl;
    };

    const renderDiscountBlock = useMemo(() => {
        return (
            <div className="bg-lemon text-palette-black font-semibold rounded-full px-4 py-2 mb-4">{`${couponData.trialDay}-days FREE`}</div>
        );
    }, [couponData.trialDay]);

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
                            {couponData.couponCode && renderDiscountBlock}
                            <h1 className="text-4xl font-bold">Sign up</h1>
                            <p className="text-sm text-palette-gray-400 mt-2">
                                Create new account
                            </p>
                            <div className="flex flex-col gap-4 mt-8 w-full">
                                <TWButton
                                    onClick={async () => {
                                        const data = await signInWithGoogle();
                                        onSignUpComplete(false, data);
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
                                        const data = await signInWithAzure();
                                        onSignUpComplete(false, data);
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
                                    onClick={() => setView('credentials')}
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
                            {couponData.couponCode && <>{renderDiscountBlock}</>}
                            <h1 className="text-4xl font-bold">Sign up</h1>
                            <p className="text-sm text-palette-gray-400 mt-2">
                                Create new account
                            </p>
                            <SignUpForm onSuccess={() => onSignUpComplete(true)} />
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
                </div>
            </div>
            <div className="text-xs text-palette-gray-500 mt-auto mx-auto mb-4">© 2025 AceTrader, Inc.</div>
        </div>
    );
};

export default SignUpNew;
