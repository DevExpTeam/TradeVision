import { useEffect, useMemo } from 'react';
import { useAuthContext } from './AuthProvider';
import { getMostRecentSubscriptionIfExists } from '@optionswatch/utils';
import _ from 'lodash';
import { SubscriptionStatus, TRENDS_AI_VERSIONS_CONFIG } from '@optionswatch/common';
import { useSetAtom } from 'jotai';
import { authAtom } from '../atom/global';

export function useSession() {
    const firebaseContext = useAuthContext();
    const setAuth = useSetAtom(authAtom);

    const token = firebaseContext?.token;

    const firebaseSession = useMemo(() => {
        return firebaseContext?.userDbInfo && firebaseContext?.user
            ? { user: { ...firebaseContext?.userDbInfo, sessionToken: token }, isMatchDbSession: true }
            : null;
    }, [firebaseContext?.userDbInfo, firebaseContext?.user, token]);

    let firebaseStatus = '';

    if (firebaseContext?.loading) {
        firebaseStatus = 'loading';
    } else if (token) {
        firebaseStatus = 'authenticated';
    } else {
        firebaseStatus = 'unauthenticated';
    }

    useEffect(() => {
        if (firebaseSession?.user) {
            setAuth({
                session: firebaseSession,
                isLoading: firebaseStatus === 'loading'
            });
        }
        if (firebaseStatus === 'loading') {
            return;
        }
    }, [firebaseStatus, firebaseSession]);

    // Sub can exist but not valid, e.g. expired and failed status
    const sub = firebaseSession && getMostRecentSubscriptionIfExists(firebaseSession.user?.subscriptions);
    const currentSessionToken = firebaseSession ? token : undefined;
    const currentUserID = firebaseSession ? firebaseSession.user?.id : null;
    const currentEmailSataOptedIn = firebaseSession ? firebaseSession.user?.email_sata_opted_in : null;
    const currentEligibleForFreeTrial = firebaseSession ? firebaseSession.user?.eligibleForFreeTrial : undefined;

    const subStatus = sub?.status;
    const customerId = sub?.customer_id;
    const subExists = !_.isNil(subStatus);

    const expiresAt = sub?.expires_at;

    const subActive = subStatus != SubscriptionStatus.CANCELED && sub ? !sub.is_expired : false;
    const subExpiration = expiresAt ? new Date(expiresAt * 1000) : null;

    const authSessionToken = process.env.NEXT_PUBLIC_STAGING_AUTH_SESSION_TOKEN ?? currentSessionToken;
    const userId = process.env.NEXT_PUBLIC_STAGING_AUTH_USER_ID ?? currentUserID;
    const sataEmailOptedIn = currentEmailSataOptedIn ?? TRENDS_AI_VERSIONS_CONFIG[0].value;

    const eligibleForFreeTrial = [undefined, true].includes(currentEligibleForFreeTrial) ? true : false;

    return {
        session: firebaseSession,
        sataEmailOptedIn,
        authStatus: firebaseStatus,
        authSessionToken,
        userId,
        sub,
        subExists,
        subStatus,
        subActive,
        subExpiration,
        eligibleForFreeTrial,
        customerId,
        isFbSession: !!firebaseSession
    };
}
