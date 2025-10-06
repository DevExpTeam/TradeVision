import PageLoader from '@optionswatch/client/components/common/page-loader';
import { useSession } from '@optionswatch/client/context/SessionProvider';
import { ClientRoutes, SubscriptionStatus } from '@optionswatch/common';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import AllPlanPricingNew from './all-plan-pricing-new';

function UpgradeMain() {
    const { subExists, subStatus, subActive, authStatus } = useSession();

    const router = useRouter();

    const isSubExists = subExists && subActive;

    const isFailed = subStatus === SubscriptionStatus.FAILED;

    useEffect(() => {
        if (isSubExists || isFailed) {
            router.push(ClientRoutes.ACCOUNT_URL);
        }
    }, [isSubExists, isFailed]);

    if (authStatus === 'loading' || isSubExists || isFailed) return <PageLoader />;

    return (
        <div className="flex flex-col overflow-y-auto min-h-screen">
            <AllPlanPricingNew />
        </div>
    );
}

export default UpgradeMain;
