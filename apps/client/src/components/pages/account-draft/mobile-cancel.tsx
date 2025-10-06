import { useRouter } from 'next/router';
import { useState } from 'react';

import { useSession } from '@optionswatch/client/context/SessionProvider';
import { useStripeSubscription } from '@optionswatch/client/hooks/usePricing';
import { ClientRoutes, SubscriptionStatus } from '@optionswatch/common';
import { SubCancelModalStep } from './types';

import { SubCancelConfirmModal } from './modals/sub-cancel-confirm/SubCancelConfirmModal';

import { LoaderCircle } from 'lucide-react';
import { TWButton } from '../../../ui';

export const MobileCancelButton = () => {
    const { sub } = useSession();
    const { navigateToCustomerPortal } = useStripeSubscription();

    const [subCancelationStep, setSubCancelationStep] = useState<SubCancelModalStep | null>(null);
    const router = useRouter();

    return (
        sub &&
        router.pathname === ClientRoutes.ACCOUNT && (
            <>
                {[SubscriptionStatus.ACTIVE, SubscriptionStatus.TRIALING].includes(sub.status) ? (
                    <TWButton
                        variant="secondaryNew"
                        disabled={status === 'pending'}
                        onClick={() => setSubCancelationStep('confirm')}
                        className="text-palette-red-400"
                    >
                        {status === 'pending' ? (
                            <LoaderCircle className="w-5 h-5 animate-spin" />
                        ) : (
                            'Cancel subscription'
                        )}
                    </TWButton>
                ) : (
                    <TWButton onClick={navigateToCustomerPortal} variant="secondaryNew">
                        Manage subscription
                    </TWButton>
                )}
                {subCancelationStep && (
                    <SubCancelConfirmModal
                        step={subCancelationStep}
                        onClose={() => setSubCancelationStep(null)}
                        setStep={setSubCancelationStep}
                    />
                )}
            </>
        )
    );
};
