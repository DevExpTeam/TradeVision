import {
    AuthError,
    createUserWithEmailAndPassword,
    GoogleAuthProvider,
    OAuthProvider,
    signInWithEmailAndPassword,
    signInWithPopup,
    signOut,
    UserCredential,
    signInWithCustomToken,
    EmailAuthProvider,
    reauthenticateWithCredential,
    updateProfile,
    User
} from 'firebase/auth';

import { firebaseAuth } from '../../firebase.client';
import { getFirebaseError, isUserCreatedRecently } from '@optionswatch/client/utils/firebaseUtils';
import { useCallback } from 'react';
import Cookies from 'js-cookie';

interface DataFirebaseInfo {
    displayName?: string;
    affiliateId?: string;
}

export function useAuth() {
    const setTokenFromTheAuth = async (data: UserCredential) => {
        const userToken = await data.user.getIdToken();
        Cookies.set('firebaseToken', userToken);
    };

    const resetTokenFromTheAuth = () => {
        Cookies.set('firebaseToken', '');
    };

    const resetAffiliateId = () => {
        localStorage.setItem('affiliateID', '');
    };

    async function updateDisplayNameWithAffiliate(user: User) {
        const displayName = user.displayName;
        const affiliateId = localStorage.getItem('affiliateID');
        let objectData: DataFirebaseInfo = {};

        if (displayName && displayName?.startsWith('{')) {
            objectData = JSON.parse(displayName);
        }

        if (affiliateId && !objectData?.affiliateId) {
            const updatedData = {
                displayName: displayName || user.email,
                affiliateId
            };

            await updateProfile(user, {
                displayName: JSON.stringify(updatedData)
            });
        }
    }

    const signInWithGoogle = useCallback(async () => {
        try {
            const provider = new GoogleAuthProvider();
            const data = await signInWithPopup(firebaseAuth, provider);
            if (isUserCreatedRecently(data.user?.metadata?.creationTime)) {
                await updateDisplayNameWithAffiliate(data.user);
            }
            resetAffiliateId();
            await setTokenFromTheAuth(data);
            return data;
        } catch (error) {
            throw getFirebaseError(error as AuthError);
        }
    }, [firebaseAuth]);

    const signInWithAzure = useCallback(async () => {
        try {
            const provider = new OAuthProvider('microsoft.com');
            const data = await signInWithPopup(firebaseAuth, provider);
            if (isUserCreatedRecently(data.user?.metadata?.creationTime)) {
                await updateDisplayNameWithAffiliate(data.user);
            }
            resetAffiliateId();
            await setTokenFromTheAuth(data);
            return data;
        } catch (error) {
            throw getFirebaseError(error as AuthError);
        }
    }, [firebaseAuth]);

    const handleFirebaseSignIn = useCallback(
        async (email: string, password: string, isSignUp = false) => {
            try {
                const data = await signInWithEmailAndPassword(firebaseAuth, email, password);
                if (isSignUp) {
                    await updateDisplayNameWithAffiliate(data.user);
                }
                resetAffiliateId();
                await setTokenFromTheAuth(data);

                return data;
            } catch (error) {
                const firebaseError = error as AuthError;
                throw getFirebaseError(firebaseError);
            }
        },
        [firebaseAuth]
    );

    const handleFirebaseSignUp = useCallback(
        async (email: string, password: string): Promise<UserCredential> => {
            try {
                const data = await createUserWithEmailAndPassword(firebaseAuth, email, password);
                resetAffiliateId();
                await setTokenFromTheAuth(data);

                return data;
            } catch (error) {
                const firebaseError = error as AuthError;
                throw getFirebaseError(firebaseError);
            }
        },
        [firebaseAuth]
    );

    const signOutUser = useCallback(async () => {
        try {
            await signOut(firebaseAuth);
            resetTokenFromTheAuth();
        } catch (error) {
            throw 'An error occurred. Please try again.';
        }
    }, [firebaseAuth]);

    const signInWithCustomTokenFn = useCallback(
        async (token: string) => {
            try {
                const data = await signInWithCustomToken(firebaseAuth, token);
                await setTokenFromTheAuth(data);
            } catch (error) {
                console.log('error', error);
                throw 'An error occurred. Please try again.';
            }
        },
        [firebaseAuth]
    );

    const reauthenticateUser = useCallback(
        async (email: string, password: string) => {
            if (!firebaseAuth.currentUser) {
                return false;
            }
            try {
                const credential = EmailAuthProvider.credential(email, password);
                await reauthenticateWithCredential(firebaseAuth.currentUser, credential);
                return true;
            } catch (error) {
                throw 'An error occurred. Please try again.';
            }
        },
        [firebaseAuth]
    );

    return {
        signInWithGoogle,
        signInWithAzure,
        signOutUser,
        handleFirebaseSignIn,
        handleFirebaseSignUp,
        signInWithCustomTokenFn,
        reauthenticateUser
    };
}
