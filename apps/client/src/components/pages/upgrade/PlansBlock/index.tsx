import { useAtom } from 'jotai';
import _ from 'lodash';
import React, { Dispatch, SetStateAction, useEffect, useRef, useState } from 'react';

import { chosenPriceIdAtom, planSubPeriodAtom } from '@optionswatch/client/atom/global';
import useAffiliateId from '@optionswatch/client/hooks/useAffiliateId';
import getStripe from '@optionswatch/client/stripe';
import { CURRENT_TIER_ONE_PRODUCT_NAME, PlanSubPeriod, ServerEndpoint } from '@optionswatch/common';
import { callApi, getEndpointUrl } from '@optionswatch/utils';
import { postcodeValidator, postcodeValidatorExistsForCountry } from 'postcode-validator';

import { SubscribeButton } from '../SubscribeButton';

import { amountsPrices, restrictedCountries } from '@optionswatch/client/components/pages/upgrade/PlansBlock/constants';
import { ErrorProps, TaxStatus } from '@optionswatch/client/components/pages/upgrade/all-plan-pricing-new';
import { currentValidCouponName } from '@optionswatch/client/components/pages/upgrade/utils';
import { useSession } from '@optionswatch/client/context/SessionProvider';
import { useFbPixel } from '@optionswatch/client/hooks/useFbPixel';
import { Circle, CircleCheck, Lock } from 'lucide-react';
import { Input, useToast } from '../../../../ui';
import { cn } from '../../../../utils/cn';
import { CountryAutocomplete } from '../../../common/country-auto-complete';

interface PlansBlockProps {
    taxStatus: TaxStatus;
    setTaxStatus: Dispatch<SetStateAction<TaxStatus>>;
    selectedCountry: string | null;
    setSelectedCountry: Dispatch<SetStateAction<string | null>>;
    isTaxedCountry: boolean;
    error: ErrorProps;
    setError: Dispatch<SetStateAction<ErrorProps>>;
    zipCode: string;
    setZipCode: Dispatch<SetStateAction<string>>;
    isLocationInfoLoading: boolean;
    setIsLocationInfoLoading: Dispatch<SetStateAction<boolean>>;
    isValidFields: () => boolean;
}

export const PlansBlock: React.FC<PlansBlockProps> = ({
    taxStatus,
    setTaxStatus,
    setError,
    error,
    selectedCountry,
    setSelectedCountry,
    isTaxedCountry,
    zipCode,
    setZipCode,
    isLocationInfoLoading,
    setIsLocationInfoLoading,
    isValidFields
}) => {
    // const setSubscriptionUpdatedNotification = useSetAtom(subscriptionUpdatedNotificationAtom);
    const { toast } = useToast();
    const [chosenPriceId, setChosenPriceId] = useAtom(chosenPriceIdAtom);
    const [planSubPeriod, setPlanSubPeriod] = useAtom(planSubPeriodAtom);
    const [taxAmount, setTaxAmount] = useState({
        monthlyTax: 0,
        yearlyTax: 0,
        yearlyMonthTax: 0
    });

    const timeoutRef = useRef<NodeJS.Timeout | null>(null);
    const previousCountryRef = useRef(selectedCountry);

    const affiliate_id = useAffiliateId();

    const { trackEvent, fbclid, fbp } = useFbPixel();

    const { session, authSessionToken, customerId, userId } = useSession();

    const isFieldDisabled = taxStatus === 'loading' || isLocationInfoLoading;

    const [validCoupon, trialDays] = currentValidCouponName();

    const calculateTax = async (zipCode: string, country: string): Promise<void> => {
        try {
            setTaxStatus('loading');

            const body = {
                postal_code: zipCode,
                country: country,
                stripe_product_id: process.env.NEXT_PUBLIC_STRIPE_PREMIUM_PRODUCT_ID,
                stripe_amount: String(amountsPrices['monthly'])
            };

            const [monthlyTaxResponse, yearTaxResponse, yearlyMonthTaxResponse] = await Promise.all([
                callApi<{ data: { taxAmountToCollect: number }; success: boolean }>({
                    url: getEndpointUrl({ endpoint: ServerEndpoint.CALCULATE_TAX }),
                    method: 'POST',
                    body,
                    requireAuth: false
                }),
                callApi<{ data: { taxAmountToCollect: number }; success: boolean }>({
                    url: getEndpointUrl({ endpoint: ServerEndpoint.CALCULATE_TAX }),
                    method: 'POST',
                    body: { ...body, stripe_amount: String(amountsPrices['yearly']) },
                    requireAuth: false
                }),
                callApi<{ data: { taxAmountToCollect: number }; success: boolean }>({
                    url: getEndpointUrl({ endpoint: ServerEndpoint.CALCULATE_TAX }),
                    method: 'POST',
                    body: { ...body, stripe_amount: String(amountsPrices['yearlyMonth']) },
                    requireAuth: false
                })
            ]);

            const monthlyTaxValid = monthlyTaxResponse.data?.success;
            const yearlyMonthTaxValid = yearlyMonthTaxResponse.data?.success;

            if (monthlyTaxValid && yearlyMonthTaxValid) {
                setTaxAmount({
                    monthlyTax: (monthlyTaxResponse.data?.data.taxAmountToCollect ?? 0) / 100,
                    yearlyTax: (yearTaxResponse.data?.data.taxAmountToCollect ?? 0) / 100,
                    yearlyMonthTax: (yearlyMonthTaxResponse.data?.data.taxAmountToCollect ?? 0) / 100
                });
                setTaxStatus('success');
            } else {
                setError((errors) => ({
                    ...errors,
                    zipCode: 'Something went wrong. Please double-check the zip code.'
                }));
                setTaxStatus('notValid');
            }
        } catch (error) {
            setError((errors) => ({ ...errors, zipCode: 'Something went wrong. Please double-check the zip code.' }));
            setTaxStatus('notValid');
        }
    };

    const getUserLocationInfo = async () => {
        try {
            const response = await fetch(`https://ipinfo.io?token=${process.env.NEXT_PUBLIC_LOCATION_TOKEN}`);
            const data = await response.json();

            setSelectedCountry(data?.country || null);
            if (Object.keys(restrictedCountries).includes(data.country)) {
                setError((errors) => ({
                    ...errors,
                    unsupportedCountry: `TradeVision Premium is not currently available in ${
                        restrictedCountries[data.country]
                    } as the cost to comply with local sales tax laws is prohibitive. Location is assessed by our payment provider, Stripe, based on your billing address.`
                }));
            }
        } catch (error) {
            return { ip: null, country: null };
        } finally {
            setIsLocationInfoLoading(false);
        }
    };

    useEffect(() => {
        getUserLocationInfo();
        setPlanSubPeriod(PlanSubPeriod.YEARLY);
    }, []);

    useEffect(() => {
        if (previousCountryRef.current !== selectedCountry) {
            setError((errors) => ({ ...errors, zipCode: '', unsupportedCountry: '', country: '' }));
        }

        if (!selectedCountry) {
            return;
        }

        setError((errors) => ({ ...errors, country: '' }));

        previousCountryRef.current = selectedCountry;

        const isRestrictedCountry = restrictedCountries[selectedCountry];
        if (isRestrictedCountry) {
            setError((errors) => ({
                ...errors,
                unsupportedCountry: `TradeVision Premium is not currently available in ${restrictedCountries[selectedCountry]} as the cost to comply with local sales tax laws is prohibitive. Location is assessed by our payment provider, Stripe, based on your billing address.`
            }));
            return;
        }

        const isSupportedCountry = postcodeValidatorExistsForCountry(selectedCountry);
        if (isSupportedCountry && !!zipCode && isTaxedCountry) {
            const isValidZipCode = postcodeValidator(zipCode, selectedCountry);
            if (!isValidZipCode) {
                setError((errors) => ({ ...errors, zipCode: 'Zip code is invalid for your region' }));
                return;
            }
            setError((errors) => ({ ...errors, zipCode: '' }));
        } else if (!isTaxedCountry) {
            setError((errors) => ({ ...errors, zipCode: '' }));
        }

        setTaxAmount({ monthlyTax: 0, yearlyTax: 0, yearlyMonthTax: 0 });

        if (isSupportedCountry && isTaxedCountry && zipCode) {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }

            timeoutRef.current = setTimeout(() => {
                calculateTax(zipCode, selectedCountry);
            }, 300);
        }

        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, [selectedCountry, zipCode]);

    // TODO: use specific hook fo that
    useEffect(() => {
        if (_.isNil(chosenPriceId)) return;

        // when user is done registering  and session is loaded then we redirect to stripe
        const redirectToStripe = async () => {
            const url = getEndpointUrl({ endpoint: ServerEndpoint.STRIPE_CREATE_CHECKOUT_SESSION });
            const isSupportedCountry = postcodeValidatorExistsForCountry(selectedCountry || '');
            const { data } = await callApi<{
                stripeSessionId?: string;
                usedExistingSubscription?: boolean;
            }>({
                url,
                method: 'POST',
                body: {
                    userId,
                    email: session?.user?.email,
                    customerId,
                    affiliateId: affiliate_id,
                    priceId: chosenPriceId,
                    successUrl: `${window.location.origin}`,
                    cancelUrl: `${window.location.origin}/upgrade`,
                    coupon: validCoupon && !session?.user?.coupon ? validCoupon : '',
                    taxCountry: selectedCountry,
                    fbclid: fbclid ? fbclid : '',
                    fbp: fbp ? fbp : '',
                    ...(isSupportedCountry && {
                        taxAmountToCollect: planSubPeriod === 'monthly' ? taxAmount.monthlyTax : taxAmount.yearlyTax,
                        preTaxAmount: amountsPrices[planSubPeriod]
                    })
                },
                bearerToken: authSessionToken,
                requireAuth: true
            });

            const stripeSessionId = data?.stripeSessionId;
            if (data?.usedExistingSubscription && !stripeSessionId) {
                const event = new Event('visibilitychange');
                document.dispatchEvent(event);
                setChosenPriceId(undefined);
                toast({
                    description: `Your ${CURRENT_TIER_ONE_PRODUCT_NAME} subscription is updated. You would not be charged until your current cycle expires.`
                });
                // setSubscriptionUpdatedNotification();
                return;
            }
            const stripe = await getStripe();

            if (validCoupon) {
                localStorage.setItem('coupon', '');
            }
            await trackEvent('InitiateCheckout');
            const { error } = await stripe!.redirectToCheckout({
                sessionId: stripeSessionId as string
            });
            // TODO: Better error handling (sentry)
            console.warn(error.message);
            setChosenPriceId(undefined);
        };

        redirectToStripe().catch(console.error);
    }, [chosenPriceId]);

    const isCouponAvailable = !!validCoupon && !session?.user?.coupon;

    return (
        <div className="flex flex-1 flex-col items-center lg:w-full lg:max-w-[612px] rounded-3xl backdrop-blur-2xl lg:p-8 gap-4 lg:border border-palette-gray-700 bg-palette-black w-full">
            <h1 className="text-4xl font-bold w-full">Premium</h1>
            <div className="flex flex-col w-full gap-4">
                <div className="flex flex-col gap-1">
                    <label htmlFor="country" className="text-sm text-palette-gray-400 text-left">
                        Country
                    </label>
                    <CountryAutocomplete
                        disabled={isFieldDisabled}
                        selectedCountries={selectedCountry ? [selectedCountry] : null}
                        onChange={(country) => {
                            setZipCode('');
                            setSelectedCountry(country.code);
                        }}
                        placeholder="Select Country (start typing)"
                    />
                </div>
                {isTaxedCountry && (
                    <div className="flex flex-col gap-1">
                        <label htmlFor="phoneNumber" className="text-sm text-palette-gray-400 text-left">
                            Zip code
                        </label>
                        <Input
                            disabled={isFieldDisabled}
                            placeholder="Enter your zip code"
                            className="bg-palette-gray-700 h-12 px-4"
                            value={zipCode}
                            onChange={({ target: { value, name } }) => {
                                if (!value) {
                                    setError((errors) => ({ ...errors, zipCode: 'Zip code is required' }));
                                }
                                setZipCode(value);
                            }}
                        />
                    </div>
                )}
                {Object.values(error).some((err) => !!err) && (
                    <div className="p-4 w-full border border-palette-red-400 text-palette-red-400 rounded-md text-left">
                        <p className="text-xs">{Object.values(error).filter((err) => !!err)[0]}</p>
                    </div>
                )}
            </div>
            <div className="flex flex-col md:flex-row gap-4 w-full">
                <div
                    onClick={() => setPlanSubPeriod(PlanSubPeriod.YEARLY)}
                    className={cn(
                        'w-full lg:w-1/2 flex flex-col h-[200px] rounded-2xl p-4 border border-palette-gray-700 gap-4 cursor-pointer',
                        planSubPeriod === PlanSubPeriod.YEARLY && 'border border-lemon'
                    )}
                >
                    <div className="flex gap-2 items-center">
                        <span className="text-sm font-semibold">Yearly</span>
                        <div className="bg-lemon text-palette-black rounded-full px-2 py-1 text-xs font-semibold">
                            SAVE 20%
                        </div>
                        {planSubPeriod === PlanSubPeriod.YEARLY ? (
                            <CircleCheck className="w-5 h-5 ml-auto text-lemon" />
                        ) : (
                            <Circle className="w-5 h-5 ml-auto text-palette-gray-500" />
                        )}
                    </div>
                    <div className="flex flex-col gap-2">
                        <div className="flex gap-1 items-end">
                            <span className="line-through text-palette-gray-400 text-lg font-bold">$39.20</span>
                            <span className="text-2xl font-bold">$16</span>
                            <span className="text-sm text-palette-gray-400">{`/ month`}</span>
                        </div>

                        <span className="text-sm text-palette-gray-400">{`billed yearly`}</span>
                        <span
                            className={cn(
                                'text-sm',
                                taxAmount.yearlyMonthTax === 0 ? 'text-transparent' : 'text-white'
                            )}
                        >{`Tax Included: $${(16 + taxAmount.yearlyMonthTax).toFixed(2)} / month`}</span>
                    </div>
                </div>
                <div
                    className={cn(
                        'w-full lg:w-1/2 flex flex-col h-[200px] rounded-2xl p-4 border border-palette-gray-700 gap-4 cursor-pointer',
                        planSubPeriod === PlanSubPeriod.MONTHLY && 'border border-lemon'
                    )}
                    onClick={() => setPlanSubPeriod(PlanSubPeriod.MONTHLY)}
                >
                    <div className="flex gap-2 items-center">
                        <span className="text-sm font-semibold">Monthly</span>
                        {planSubPeriod === PlanSubPeriod.MONTHLY ? (
                            <CircleCheck className="w-5 h-5 ml-auto text-lemon" />
                        ) : (
                            <Circle className="w-5 h-5 ml-auto text-palette-gray-500" />
                        )}
                    </div>
                    <div className="flex flex-col gap-2">
                        <div className="flex gap-1 items-end">
                            <span className="line-through text-palette-gray-400 text-lg font-bold">$48.99</span>
                            <span className="text-2xl font-bold">$19.99</span>
                            <span className="text-sm text-palette-gray-400">{`/ month`}</span>
                        </div>

                        <span className="text-sm text-palette-gray-400">{`billed monthly **`}</span>
                        <span
                            className={cn('text-sm', taxAmount.monthlyTax === 0 ? 'text-transparent' : 'text-white')}
                        >{`Tax Included: $${(19.99 + taxAmount.monthlyTax).toFixed(2)} / month`}</span>
                    </div>
                </div>
            </div>
            <p className="text-sm text-palette-gray-400">
                ** Discounted rates will be applied every month or year when subscribed.
            </p>
            {isCouponAvailable && (
                <div className="bg-lemon text-palette-black font-semibold rounded-full px-4 py-2 mb-4">{`${trialDays}-days FREE`}</div>
            )}

            <div className="w-full lg:block hidden">
                <SubscribeButton isValidFields={isValidFields} />
            </div>

            <p className="text-sm">
                {`You won't be charged in the first ${
                    isCouponAvailable && trialDays ? trialDays : 7
                } days. Cancel anytime.`}
                {/* <br></br>
                Discounted rates will be applied every single month when subscribed. */}
            </p>

            <div className="flex gap-2 items-center mt-2 text-gray-400">
                <Lock className="w-4 h-4" />
                <p className="text-sm">Payments secured with Stripe</p>
            </div>
        </div>
    );
};
