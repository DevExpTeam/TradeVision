import { chosenPriceIdAtom, planSubPeriodAtom } from '@optionswatch/client/atom/global';
import { currentValidCouponName } from '@optionswatch/client/components/pages/upgrade/utils';
import { ClientRoutes, PLAN_PRICING_DETAILS, PlanSubPeriod } from '@optionswatch/common';
import { useAtomValue, useSetAtom } from 'jotai';
import { LoaderCircle } from 'lucide-react';
import { useRouter } from 'next/router';
import React, { useState } from 'react';
import { TWButton } from '../../../../ui';
interface SubscribeButtonProps {
    disabled?: boolean;
    isValidFields: () => boolean;
}

export const SubscribeButton: React.FC<SubscribeButtonProps> = ({ disabled, isValidFields }) => {
    const router = useRouter();
    const setChosenPriceId = useSetAtom(chosenPriceIdAtom);
    const planSubPeriod = useAtomValue(planSubPeriodAtom);
    const [isLoading, setIsLoading] = useState(false);
    const [_coupon, trialDays] = currentValidCouponName();
    return (
        <TWButton
            variant="primaryNew"
            size="lg"
            className="w-full"
            disabled={isLoading || disabled}
            onClick={() => {
                if (isValidFields()) {
                    if (planSubPeriod === PlanSubPeriod.FREE) {
                        router.push(ClientRoutes.BASE_URL);
                    }
                    if (PLAN_PRICING_DETAILS.length) {
                        setIsLoading(true);
                        setChosenPriceId(PLAN_PRICING_DETAILS[1]?.stripePriceId?.[planSubPeriod]);
                    }
                }
            }}
        >
            {isLoading ? (
                <LoaderCircle className="w-5 h-5 animate-spin" />
            ) : planSubPeriod === PlanSubPeriod.FREE ? (
                'Start for free'
            ) : (
                `Start ${trialDays ? `${trialDays}-days` : '7-day'} trial`
            )}
        </TWButton>
    );
};
