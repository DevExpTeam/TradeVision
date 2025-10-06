import { useEffect, useMemo, useState } from 'react';

import { planSubPeriodAtom } from '@optionswatch/client/atom/global';
import { PlanTitles } from '@optionswatch/client/components/pages/home/welcome/Plans';
import { useSession } from '@optionswatch/client/context/SessionProvider';
import { useStripeSubscription } from '@optionswatch/client/hooks/usePricing';
import { ClientRoutes, PLAN_PRICING_DETAILS, PlanSubPeriod, SubscriptionStatus } from '@optionswatch/common';
import { useAtom } from 'jotai/index';
import { CircleCheck, CircleX, InfoIcon, LoaderCircle, Settings } from 'lucide-react';
import { useRouter } from 'next/router';
import { TWButton } from '../../../ui';
import { cn } from '../../../utils/cn';
import { SubCancelConfirmModal } from './modals/sub-cancel-confirm/SubCancelConfirmModal';
import { SubCancelModalStep } from './types';

// Todo should be deleted on 08.07.2024
const currentPlans = [
    {
        id: 'founders',
        title: PlanTitles.Premium,
        price: {
            month: { main: '$14', adornment: '.99', perMonth: true },
            annual: { main: '$12', adornment: '.50', perMonth: true }
        },
        description: { month: 'Charging monthly', annual: 'Charging $149.99/yearly' },
        buttonText: 'Try it for free',
        buttonVariant: 'primary',
        features: [
            { title: 'Stock screener', enabled: true },
            { title: 'Stock chart', enabled: true },
            { title: 'Options screener', enabled: true },
            { title: 'Watch list', enabled: true },
            { title: 'Open interest & volume overlay', enabled: true },
            { title: 'Live options data', enabled: true },
            { title: 'Chance of profit', enabled: true }
        ],
        highlight: true
    },
    {
        id: 'general',
        title: PlanTitles.Premium,
        price: {
            month: { main: '$19', adornment: '.99', perMonth: true },
            annual: { main: '$16', perMonth: true }
        },
        description: { month: 'Charging monthly', annual: 'Charging $192/yearly' },
        buttonText: 'Try it for free',
        buttonVariant: 'primary',
        features: [
            { title: 'Stock screener', enabled: true },
            { title: 'Stock chart', enabled: true },
            { title: 'Options screener', enabled: true },
            { title: 'Watch list', enabled: true },
            { title: 'Open interest & volume overlay', enabled: true },
            { title: 'Live options data', enabled: true },
            { title: 'Chance of profit', enabled: true }
        ],
        highlight: true
    },
    {
        id: 'general_mobile',
        title: PlanTitles.Premium_Mobile,
        price: {
            month: { main: '$23', adornment: '.99', perMonth: true },
            annual: { main: '$230', adornment: '', perMonth: false }
        },
        description: { month: 'Charging monthly', annual: 'Charging $230/yearly' },
        buttonText: '',
        buttonVariant: 'primary',
        features: [
            { title: 'Stock screener', enabled: true },
            { title: 'Stock chart', enabled: true },
            { title: 'Options screener', enabled: true },
            { title: 'Watch list', enabled: true },
            { title: 'Open interest & volume overlay', enabled: true },
            { title: 'Live options data', enabled: true },
            { title: 'Chance of profit', enabled: true }
        ],
        highlight: true
    }
];

const getConfig = (currentId: string) => {
    return currentPlans.filter((config) => config.id === currentId)[0];
};

export const AccountPlan = () => {
    const [planSubPeriod, setPlanSubPeriod] = useAtom(planSubPeriodAtom);
    const { sub, subActive, subStatus, subExists, subExpiration } = useSession();

    const [subCancelationStep, setSubCancelationStep] = useState<SubCancelModalStep | null>(null);
    const plan = useMemo(() => {
        const mobilePlanIds = [
            PLAN_PRICING_DETAILS[2]?.stripePriceId?.[PlanSubPeriod.MONTHLY_MOBILE],
            PLAN_PRICING_DETAILS[2]?.stripePriceId?.[PlanSubPeriod.YEARLY_MOBILE]
        ];

        if (mobilePlanIds.includes(sub?.price_id) && subActive) {
            return getConfig('general_mobile');
        } else if (
            (sub?.price_id === PLAN_PRICING_DETAILS[1]?.stripePriceId?.[PlanSubPeriod.YEARLY_FOUNDERS] ||
                sub?.price_id === PLAN_PRICING_DETAILS[1]?.stripePriceId?.[PlanSubPeriod.MONTHLY_FOUNDERS]) &&
            subActive
        ) {
            return getConfig('founders');
        }
        return getConfig('general');
    }, [sub?.price_id, subActive]);

    const isFree = planSubPeriod === PlanSubPeriod.FREE;
    const isYearly = planSubPeriod === PlanSubPeriod.YEARLY;

    const { push } = useRouter();

    const isMonthlySubscription = useMemo(() => {
        return (
            sub?.price_id === PLAN_PRICING_DETAILS[1]?.stripePriceId?.[PlanSubPeriod.MONTHLY] ||
            sub?.price_id === PLAN_PRICING_DETAILS[1]?.stripePriceId?.[PlanSubPeriod.MONTHLY_FOUNDERS] ||
            (sub?.price_id === PLAN_PRICING_DETAILS[2]?.stripePriceId?.[PlanSubPeriod.MONTHLY_MOBILE] && subActive)
        );
    }, [sub?.price_id, subActive]);

    const isYearlySubscription = useMemo(() => {
        return (
            sub?.price_id === PLAN_PRICING_DETAILS[1]?.stripePriceId?.[PlanSubPeriod.YEARLY] ||
            sub?.price_id === PLAN_PRICING_DETAILS[1]?.stripePriceId?.[PlanSubPeriod.YEARLY_FOUNDERS] ||
            (sub?.price_id === PLAN_PRICING_DETAILS[2]?.stripePriceId?.[PlanSubPeriod.YEARLY_MOBILE] && subActive)
        );
    }, [sub?.price_id, subActive]);

    useEffect(() => {
        if (subExists && isMonthlySubscription) {
            setPlanSubPeriod(PlanSubPeriod.MONTHLY);
        } else if (subExists && isYearlySubscription) {
            setPlanSubPeriod(PlanSubPeriod.YEARLY);
        } else {
            setPlanSubPeriod(PlanSubPeriod.FREE);
        }
    }, [sub]);

    const { navigateToCustomerPortal } = useStripeSubscription();

    const isToBeCanceled = subStatus === SubscriptionStatus.TO_BE_CANCELED;
    const isCanceled = subStatus === SubscriptionStatus.CANCELED;
    const isFailed = subStatus === SubscriptionStatus.FAILED;

    const subType = useMemo(() => {
        if (planSubPeriod === PlanSubPeriod.MONTHLY && !isCanceled) {
            return 'month';
        }
        return 'annual';
    }, [planSubPeriod, isCanceled]);

    const subscriptionInfoText = useMemo(() => {
        const dateText = subExpiration?.toDateString().replace(/(\d{4})$/, ', $1');
        if (isToBeCanceled) {
            return `Plan expires on: ${dateText} (Canceled)`;
        } else if (isFailed) {
            return 'We have detected an issue with your payment. Please click to Update your payment method';
        } else {
            return `Plan renews on: ${dateText}`;
        }
    }, [isToBeCanceled, subExpiration]);

    const subscriptionButtonText = useMemo(() => {
        if (isFree) {
            return 'Try 7-days free trial';
        } else if (isCanceled) {
            return 'Subscribe now';
        } else {
            return '';
        }
    }, [isFree, subExpiration]);

    const manageButtonText = useMemo(() => {
        if (isFailed) {
            return 'Update payment method';
        } else {
            return 'Manage subscription';
        }
    }, [isFailed]);

    const isRedSubscriptionInfoTextColor = isToBeCanceled || isFailed;

    const isUnlockText = isFree || isFailed || isCanceled;

    const isSubscribeButton = isFree || isCanceled;

    const isDateText = !isFree && !isCanceled;

    const isMobilePlan = plan.id === 'general_mobile';

    return (
        <div className="flex flex-col h-full">
            <div className="flex flex-col justify-center items-center text-center pt-4 pb-4">
                {!isMobilePlan && (
                    <div className="flex gap-2 items-center">
                        <span className="text-base font-medium">
                            {isFree ? 'Try ' : ''}
                            {plan.title.split('Tier')[0]}
                        </span>
                        {!isYearly && !isCanceled && !isFailed && (
                            <div className="bg-lemon text-palette-black font-semibold rounded-full px-2 py-1 text-xs">
                                {isFree ? '7-DAYS FREE TRIAL' : 'SAVE 20% WITH ANNUAL BILLING'}
                            </div>
                        )}
                    </div>
                )}
                {isMobilePlan && (
                    <p className="text-base font-medium">{`Current plan: ${plan.title.split('Tier')[0]}`}</p>
                )}
                <div className={'flex items-end mt-8'}>
                    <h2 className="text-3xl font-semibold">$</h2>
                    <h2 className="text-6xl font-semibold leading-13">{plan.price[subType].main.substring(1)}</h2>
                    {plan.price[subType].adornment && (
                        <h2 className="text-3xl font-semibold">{plan.price[subType].adornment}</h2>
                    )}
                    {!isMobilePlan && (
                        <p className="text-sm pl-1 text-palette-gray-500">{` / month${
                            subType === 'annual' ? ', paid yearly' : ''
                        }`}</p>
                    )}
                </div>
                <p className="text-xs text-palette-gray-500 mt-2">*Tax or VAT charges not included</p>
                {isDateText && (
                    <div className="mt-2">
                        <p
                            className={cn(
                                'text-sm font-semibold',
                                isRedSubscriptionInfoTextColor && 'text-palette-red-400'
                            )}
                        >
                            {subscriptionInfoText}
                        </p>
                    </div>
                )}
                {isToBeCanceled && subActive && !isMobilePlan && (
                    <p className="text-xs text-palette-gray-500 mt-2">
                        Your subscription will end after the current billing period. To stop your subscription from
                        cancelling,
                        <a className="text-palette-blue-400" href="#" onClick={navigateToCustomerPortal}>
                            {' click here'}
                        </a>
                        .
                    </p>
                )}
                {isUnlockText && (
                    <p className="text-sm text-palette-gray-500 mt-8">Unlock the full power of TradeVision.</p>
                )}
            </div>

            <div className="flex flex-col gap-3 px-4">
                {plan.features.map(({ title, enabled }) => (
                    <div key={title} className="flex items-center gap-3">
                        {enabled ? (
                            <CircleCheck className="text-lemon w-5 h-5" />
                        ) : (
                            <CircleX className="text-palette-gray-500 w-5 h-5" />
                        )}
                        <p className="text-sm text-palette-gray-500">{title}</p>
                    </div>
                ))}
            </div>

            {isMobilePlan && (
                <div className="flex gap-2 px-4 bg-palette-gray-800 rounded-lg m-4 p-4 mt-auto">
                    <InfoIcon className="w-4 h-4 text-palette-gray-500 shrink-0" />
                    <p className="text-sm text-palette-gray-500">
                        This subscription was purchased through the mobile app and can only be managed there. To make
                        changes, please open the app on your device.
                    </p>
                </div>
            )}

            {!isMobilePlan && (
                <>
                    {isSubscribeButton ? (
                        <>
                            <div className="flex flex-col gap-2 px-4 bg-palette-gray-800 rounded-lg m-4 p-4">
                                <p className="text-base font-semibold">Current plan: Free</p>
                                <p className="text-sm text-palette-gray-500">
                                    {'0/month'}
                                    <br />
                                    The simplest way to gain basic trading possibilities.
                                </p>
                            </div>
                            <div className="flex justify-center sticky bottom-0 w-full bg-gray-900 py-2">
                                <TWButton onClick={() => push(ClientRoutes.UPGRADE)} variant="primaryNew" size="lg">
                                    {subscriptionButtonText}
                                </TWButton>
                            </div>
                        </>
                    ) : (
                        <div className="flex justify-center sticky bottom-0 w-full bg-gray-900 p-2 gap-2 mt-4">
                            <TWButton
                                onClick={navigateToCustomerPortal}
                                variant="secondaryNew"
                                size={'sm'}
                                className="text-sm"
                            >
                                <Settings className="w-4 h-4" />
                                {manageButtonText}
                            </TWButton>
                            {sub && [SubscriptionStatus.ACTIVE, SubscriptionStatus.TRIALING].includes(sub.status) && (
                                <TWButton
                                    disabled={status === 'pending'}
                                    variant="secondaryNew"
                                    onClick={() => setSubCancelationStep('confirm')}
                                    size={'sm'}
                                    className="text-palette-red-400 text-sm"
                                >
                                    {status === 'pending' ? (
                                        <LoaderCircle className="w-5 h-5 animate-spin" />
                                    ) : (
                                        'Cancel subscription'
                                    )}
                                </TWButton>
                            )}
                        </div>
                    )}
                    {subCancelationStep && (
                        <SubCancelConfirmModal
                            step={subCancelationStep}
                            onClose={() => setSubCancelationStep(null)}
                            setStep={setSubCancelationStep}
                        />
                    )}
                </>
            )}
        </div>
    );
};
