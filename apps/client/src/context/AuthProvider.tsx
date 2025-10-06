import { mixPanelLoadedAtom } from '@optionswatch/client/atom/global';
import AuthGuard from '@optionswatch/client/components/common/auth-guard';
import { useAuthToken } from '@optionswatch/client/hooks/useAuthToken';
import { useIntercom } from '@optionswatch/client/hooks/useIntercom';
import { ClientRoutes, Environment, ServerEndpoint } from '@optionswatch/common';
import {
    callApi,
    getEndpointUrl,
    getEnvironmentFrontEnd,
    getMostRecentSubscriptionIfExists,
    mapSubcriptionsStatus
} from '@optionswatch/utils';
import { User as FirebaseUser, onAuthStateChanged } from 'firebase/auth';
import { useAtom } from 'jotai';
import mixpanel from 'mixpanel-browser';
import { useRouter } from 'next/router';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { firebaseAuth } from '../../firebase.client';
import RewardFullScript from '../../rewardful';
import Script from 'next/script';
import { tailwindColorsAtom, themeTWEAtom } from '../atom/global/theme';
import { useSession } from '@optionswatch/client/context/SessionProvider';
import { setUser } from '@sentry/browser';
import { IUser } from '../types/user';
import { Spinner } from '../ui';

function SentryWithUserInfo({ children }) {
    const { session } = useSession();

    useEffect(() => {
        if (session?.user) {
            setUser({ id: session.user.id });
        } else {
            setUser(null);
        }
    }, [session]);

    return children;
}

interface AuthContextType {
    user: FirebaseUser | null;
    loading: boolean;
    token: string;
    userDbInfo: any | null;
    getToken: () => void;
    isFbOauth?: boolean;
    setLoading: (arg: boolean) => void;
}

const defaultAuthState: AuthContextType = {
    user: null,
    loading: false,
    token: '',
    userDbInfo: null,
    isFbOauth: false,
    getToken: () => {},
    setLoading: () => {}
};

const AuthContext = createContext<AuthContextType>(defaultAuthState);

export const AuthProvider = ({ Component, pageProps }: { Component: any; pageProps: any }) => {
    const router = useRouter();
    const [isMixpanelIdentified, setIsMixpanelIdentified] = useState(false);
    const [mixPanelLoaded, setMixPanelLoaded] = useAtom(mixPanelLoadedAtom);

    useEffect(() => {
        mixpanel.init(process.env.NEXT_PUBLIC_MIXPANEL_PROJECT_ID as string, {
            debug: getEnvironmentFrontEnd() === Environment.LOCAL,
            track_pageview: true,
            persistence: 'localStorage',
            loaded: () => {
                setMixPanelLoaded(true);
                console.log('Mixpanel initialized');
            }
        });
    }, []);

    const [authState, setAuthState] = useState<{
        user: FirebaseUser | null;
        loading: boolean;
        token: string;
        userDbInfo: IUser | null;
    }>({
        user: null,
        loading: true,
        token: '',
        userDbInfo: null
    });

    const setToken = (currentToken: string) => {
        setAuthState((currentState) => ({ ...currentState, token: currentToken }));
    };

    const setLoading = (currentLoading: boolean) => {
        setAuthState((currentState) => ({ ...currentState, loading: currentLoading }));
    };

    useAuthToken({ token: authState.token, setToken });
    useIntercom(authState.userDbInfo);

    useAtom(themeTWEAtom);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(firebaseAuth, (user) => {
            setAuthState((prev) => ({ ...prev, user }));
            getToken();
        });
        return unsubscribe;
    }, [firebaseAuth]);

    const getToken = useCallback(async () => {
        const user = firebaseAuth.currentUser;
        if (user?.uid) {
            setAuthState((currentState) => ({ ...currentState, userDbInfo: null, loading: true }));

            try {
                const fetchWithRetry = async (attempts: number) => {
                    for (let attempt = 0; attempt < attempts; attempt++) {
                        try {
                            if (attempt > 0) {
                                await new Promise((resolve) => setTimeout(resolve, 1000));
                            }

                            const currentUser = await callApi<IUser | null>({
                                url: getEndpointUrl({
                                    endpoint: ServerEndpoint.GET_USER_BY_FIREBASE_ID,
                                    params: [user.uid]
                                }),
                                requireAuth: false
                            });

                            if (currentUser.data) {
                                setAuthState((currentState) => ({
                                    ...currentState,
                                    userDbInfo: currentUser.data || null
                                }));
                                if (router.pathname === '/') {
                                    router.replace(ClientRoutes.BASE_URL);
                                }
                                return;
                            }
                        } catch (error) {
                            console.error('Attempt', attempt + 1, 'failed:', error);
                        }
                    }
                    setAuthState((currentState) => ({ ...currentState, userDbInfo: null }));
                };
                await fetchWithRetry(3);
            } finally {
                setAuthState((currentState) => ({ ...currentState, loading: false }));
            }
        } else {
            setAuthState((currentState) => ({ ...currentState, loading: false, user: null, userDbInfo: null }));
        }
    }, [firebaseAuth]);

    const isFbGoogleUser = authState.user?.providerData?.some((profile) => profile.providerId === 'google.com');
    const isMicrosoftUser = authState.user?.providerData?.some((profile) => profile.providerId === 'microsoft.com');

    const isFbOauth = isFbGoogleUser || isMicrosoftUser;

    const providerValue = useMemo(
        () => ({
            user: authState.user,
            loading: authState.loading,
            token: authState.token,
            userDbInfo: authState.userDbInfo,
            getToken,
            setLoading,
            isFbOauth
        }),
        [authState.user, authState.loading, authState.token, authState.userDbInfo, getToken, isFbOauth]
    );

    // mixpanel identify user
    useEffect(() => {
        if (authState.userDbInfo && !isMixpanelIdentified && mixPanelLoaded) {
            const { name, email, id, subscriptions, ...rest } = authState.userDbInfo;
            mixpanel.identify(id);
            const subStatus = getMostRecentSubscriptionIfExists(subscriptions)?.status;
            const mixpanelStatus = subStatus && mapSubcriptionsStatus(subStatus);

            mixpanel.people.set({
                $name: name,
                $email: email,
                subscription_status: mixpanelStatus || subStatus,
                ...rest
            });
            setIsMixpanelIdentified(true);
        }
    }, [authState.userDbInfo, isMixpanelIdentified, mixPanelLoaded]);

    // featurebase identify user
    useEffect(() => {
        if (authState.user?.uid && authState?.userDbInfo?.email) {
            const win = window as any;
            if (typeof win.Featurebase !== 'function') {
                win.Featurebase = function (...args: any[]) {
                    (win.Featurebase.q = win.Featurebase.q || []).push(args);
                };
            }
            if (typeof win.Featurebase !== 'function') {
                return;
            }
            const basePayload = {
                organization: 'tradevision',
                email: authState.userDbInfo.email,
                name: authState.userDbInfo.name ?? 'Fellow Trader',
                id: authState.userDbInfo.id,
                userHash: authState.userDbInfo.featurebase_hash
            };
            const payload = authState.userDbInfo?.image
                ? {
                      ...basePayload,
                      profilePicture: authState.userDbInfo?.image
                  }
                : basePayload;
            win.Featurebase('identify', payload, (err: Error | null) => {
                if (err) {
                    console.error(err);
                } else {
                    console.log('Please feel free giving us feedback to improve your experience !');
                }
            });
        }
    }, [authState.user?.uid, authState.userDbInfo?.featurebase_hash, authState.userDbInfo?.email]);

    if (
        (Component.requireAuth || Component.isAllView) &&
        ((!!authState.user?.uid && !authState.userDbInfo) || authState.loading)
    ) {
        return (
            <div className="flex justify-center items-center w-screen h-screen">
                <Spinner />
            </div>
        );
    }

    return (
        <AuthContext.Provider value={providerValue}>
            <SentryWithUserInfo>
                <RewardFullScript />
                <Script src="https://do.featurebase.app/js/sdk.js" id="featurebase-sdk" />
                <AuthGuard requireAuth={Component.requireAuth} isAllView={Component.isAllView}>
                    <Component {...pageProps} />
                </AuthGuard>
            </SentryWithUserInfo>
        </AuthContext.Provider>
    );
};

export const useAuthContext = () => {
    return useContext(AuthContext);
};
