import { AuthError } from 'firebase/auth';
import { firebaseErrors } from '@optionswatch/client/constants/firebaseConstants';

export const getFirebaseError = (firebaseError: AuthError): string => {
    return firebaseErrors[firebaseError.code] || firebaseErrors['default'];
};

const MIN_3 = 180000;

export const isUserCreatedRecently = (creationTime: string | undefined) => {
    if (!creationTime) {
        return false;
    }
    const createdAtDate = new Date(creationTime);

    const currentDate = new Date();

    const timeDifference = currentDate.getTime() - createdAtDate.getTime();

    return timeDifference <= MIN_3;
};

export const isUserCreated = (metadata: { creationTime?: string; lastSignInTime?: string } | undefined) => {
    const creationTime = metadata?.creationTime;
    const lastSignInTime = metadata?.lastSignInTime;
    if (!creationTime || !lastSignInTime) {
        return false;
    }
    const creationDate = new Date(creationTime);
    const lastSignInDate = new Date(lastSignInTime);
    return creationDate.getTime() === lastSignInDate.getTime();
};
