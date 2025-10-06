import { getIsSubActive } from '@optionswatch/client/atom/global';
import { useAuthContext } from '@optionswatch/client/context/AuthProvider';
import { routeConfig } from '@optionswatch/client/components/layout/tabbar';
import { currentValidActiveUserCouponName } from '@optionswatch/client/components/pages/upgrade/utils';
import { useFbPixel } from '@optionswatch/client/hooks/useFbPixel';
import { ClientRoutes, ServerEndpoint } from '@optionswatch/common';
import { callApi, getEndpointUrl } from '@optionswatch/utils';
import { useRouter } from 'next/router';
import { JSX, useEffect } from 'react';
import PageLoader from '../page-loader';
import { useSession } from '@optionswatch/client/context/SessionProvider';
import { Toaster, useToast } from '@optionswatch/client/ui';

function AuthGuard({
    children,
    requireAuth,
    isAllView
}: {
    children: JSX.Element;
    requireAuth?: boolean;
    isAllView?: boolean;
}) {
    const { toast } = useToast();
    const { session, authStatus, isFbSession, authSessionToken } = useSession();
    const { isFbOauth, user } = useAuthContext();
    useFbPixel(true);

    const router = useRouter();

    const isTabPage = routeConfig.some(
        (routerTabPath) =>
            routerTabPath.pathname === router.pathname &&
            routerTabPath.pathname !== ClientRoutes.ACCOUNT &&
            routerTabPath.pathname !== ClientRoutes.HELP
    );

    useEffect(() => {
        const applyCouponCode = async (coupon: string, trial: string) => {
            const payload = await callApi<{ success: boolean; message: string }>({
                method: 'POST',
                body: {
                    coupon
                },
                url: getEndpointUrl({
                    endpoint: ServerEndpoint.APPLY_COUPON_CODE_ACTIVE_USER
                }),
                requireAuth: true,
                bearerToken: authSessionToken
            });

            if (payload?.data?.success) {
                toast({
                    title: '🎉 Congrats!',
                    description: 'Your account subscription has been extended for 5 days.'
                });
                // setGlobalToastMessage(`🎉 Congrats! Your account subscription has been extended for ${trial} days.`);
            }
        };
        if (requireAuth) {
            const [validCoupon, trial] = currentValidActiveUserCouponName();
            if (
                authStatus === 'authenticated' &&
                !getIsSubActive(session?.user?.subscriptions) &&
                isTabPage &&
                session?.user?.emailVerified
            ) {
                router.push(ClientRoutes.UPGRADE);
            } else if (getIsSubActive(session?.user?.subscriptions) && validCoupon && trial) {
                if (!session?.user?.coupon) {
                    applyCouponCode(validCoupon, trial);
                }
                localStorage.setItem('coupon', '');
            }
        }
    }, [authStatus, session, isTabPage]);

    useEffect(() => {
        if (requireAuth) {
            if (authStatus === 'unauthenticated') {
                router.push(ClientRoutes.BASE_URL);
            }
            if (!session?.isMatchDbSession && authStatus === 'authenticated' && !isFbSession) {
            } else if (
                authStatus === 'authenticated' &&
                !session?.user?.isOauthUser &&
                !isFbOauth &&
                !session?.user?.emailVerified
            ) {
                router.push(ClientRoutes.EMAIL_CONFIRM);
            }
        }
    }, [authStatus, session, requireAuth]);

    if ((requireAuth || (isAllView && user?.uid)) && (authStatus === 'loading' || authStatus === 'unauthenticated')) {
        return <PageLoader />;
    }

    return (
        <>
            {/* <GlobalNotificationComponent /> */}
            {children}
            <Toaster />
        </>
    );
}

export default AuthGuard;
