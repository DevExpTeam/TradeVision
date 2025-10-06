import { useEffect, useState } from 'react';
import { callApi, getEndpointUrl } from '@optionswatch/utils';
import { ServerEndpoint } from '@optionswatch/common';
import { useSession } from '../context/SessionProvider';

export type GetReferral = {
    visitors: number;
    leads: number;
    conversions: number;
    paid: string;
    pending: string;
    total: string;
    message: string;
    userReferralLink: string;
    userReferralId: string;
};

export const REFERRAL_EMPTY_STATE = {
    visitors: 0,
    leads: 0,
    conversions: 0,
    paid: '0.00',
    pending: '0.00',
    total: '0.00',
    message: '',
    userReferralLink: '',
    userReferralId: ''
};

const useReferral = () => {
    const { authSessionToken } = useSession();
    const [referralInfo, setReferralInfo] = useState<GetReferral>({ ...REFERRAL_EMPTY_STATE });
    const [referralLoading, setReferralLoading] = useState(false);
    const [error, setError] = useState({ createGetReferral: '' });

    useEffect(() => {
        createGetAffiliate();
    }, []);

    const createGetAffiliate = async () => {
        setReferralLoading(true);
        setError({ createGetReferral: '' });

        try {
            const url = getEndpointUrl({ endpoint: ServerEndpoint.CREATE_GET_REFERRAL });

            const payload = await callApi<GetReferral>({
                url,
                method: 'POST',
                requireAuth: true,
                bearerToken: authSessionToken
            });

            if (payload.data?.message !== 'ok') {
                setError({ createGetReferral: 'Something went wrong. Please close the modal and try again later.' });
            } else {
                setReferralInfo(payload.data);
            }
        } catch (err) {
            setError({ createGetReferral: 'Something went wrong. Please close the modal and try again later.' });
        } finally {
            setReferralLoading(false);
        }
    };

    return { createGetAffiliate, referralLoading, error, referralInfo };
};

export default useReferral;
