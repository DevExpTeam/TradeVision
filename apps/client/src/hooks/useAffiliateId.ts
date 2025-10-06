import { useState, useEffect } from 'react';
import { useAuthContext } from '@optionswatch/client/context/AuthProvider';

const useAffiliateId = () => {
    const [affiliateId, setAffiliateId] = useState('');
    const { user } = useAuthContext();

    useEffect(() => {
        try {
            const displayName = user?.displayName;
            if (displayName && displayName.startsWith('{')) {
                const parsedDisplayName = JSON.parse(displayName);
                if (parsedDisplayName?.affiliateId) {
                    setAffiliateId(parsedDisplayName.affiliateId);
                }
            }
        } catch (error) {
            console.error('Error parsing affiliate ID:', error);
        }
    }, [user]);

    return affiliateId;
};

export default useAffiliateId;
