import { useEffect } from 'react';
import Intercom from '@intercom/messenger-js-sdk';
import { IUser } from '../types/user';

export const useIntercom = (userDbInfo: IUser | null) => {
    const intercomAppId = process.env.NEXT_PUBLIC_INTERCOM_APP_ID;

    useEffect(() => {
        if (userDbInfo && intercomAppId) {
            Intercom({
                app_id: intercomAppId,
                user_id: userDbInfo.id,
                name: userDbInfo.name || '',
                email: userDbInfo.email,
                created_at: userDbInfo.createdAt
            });
        } else if (intercomAppId) {
            Intercom({ app_id: intercomAppId });
        }
    }, [userDbInfo?.name, userDbInfo?.id, userDbInfo?.email, userDbInfo?.createdAt]);

    return null;
};
