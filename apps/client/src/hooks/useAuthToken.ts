import { Dispatch, SetStateAction, useEffect, useState } from 'react';
import { firebaseAuth } from '../../firebase.client';
import Cookies from 'js-cookie';

interface AuthTokenProps {
    token: string;
    setToken: (arg: string) => void;
}

export const useAuthToken = ({ token, setToken }: AuthTokenProps) => {
    useEffect(() => {
        let intervalId: NodeJS.Timeout | null = null;

        async function fetchToken() {
            if (firebaseAuth.currentUser) {
                const idToken = await firebaseAuth.currentUser.getIdToken(true);
                setToken(idToken);
                Cookies.set('firebaseToken', idToken);
            } else if (token) {
                setToken('');
                Cookies.set('firebaseToken', '');
            }
        }

        const handleOnline = () => {
            fetchToken();
        };

        fetchToken();
        intervalId = setInterval(fetchToken, 15 * 60 * 1000);
        window.addEventListener('online', handleOnline);

        return () => {
            if (intervalId) {
                clearInterval(intervalId);
            }
            window.removeEventListener('online', handleOnline);
        };
    }, [firebaseAuth.currentUser]);

    return null;
};
