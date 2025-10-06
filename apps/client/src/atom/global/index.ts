import { SubscriptionClientPayload } from '@optionswatch/common';
import { getMostRecentSubscriptionIfExists, validateSubscription } from '@optionswatch/utils';
import { atom } from 'jotai';
import { NYSEMarket } from '@optionswatch/utils';
import { Session } from '@optionswatch/client/types/user';

export * from './layout';
export * from './upgrade';

export const mixPanelLoadedAtom = atom<boolean>(false);

export const marketOpenAtom = atom<boolean>(new NYSEMarket().isOpen());

export const authAtom = atom<{ session: Session | null; isLoading: boolean }>({
    session: null,
    isLoading: true
});

export const authSessionTokenAtom = atom((get) => {
    const auth = get(authAtom);
    return auth?.session?.user?.sessionToken;
});

export const authSubscribedAtom = atom((get) => {
    const auth = get(authAtom);
    return getIsSubActive(auth?.session?.user?.subscriptions);
});

export const getIsSubActive = (subscriptions: Array<SubscriptionClientPayload> | undefined) => {
    const sub = getMostRecentSubscriptionIfExists(subscriptions);
    if (!sub) {
        return false;
    }
    return validateSubscription(sub, 1);
};
