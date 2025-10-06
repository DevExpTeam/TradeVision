import React from 'react';
import { AFFILIATE_SIGNUP_LINK } from '@optionswatch/client/components/pages/affilate/constants';
import { TWButton } from '@optionswatch/client/ui';

export const AffiliateTitle = () => {
    return (
        <div className="font-rethink-sans v-flex gap-3 items-center my-[90px] justify-center rounded-4xl w-[662px] max-md:w-[400px] max-md:my-[48px]">
            <span className="text-5xl pt-4 font-semibold max-md:text-4xl max-sm:text-3xl">Earn $18 per affiliate</span>
            <span className="text-lg text-gray-400 font-medium whitespace-break-spaces text-center max-md:text-base max-sm:text-sm">
                Join our Affiliate Program on Rewardful to earn rewards for referring customers. Track your referrals,
                get paid monthly and enjoy hassle-free payouts.
            </span>
            <a href={AFFILIATE_SIGNUP_LINK} target="_blank">
                <TWButton variant="primaryNew" className="py-3.5 px-6 text-lg mt-10">
                    Become an affiliate
                </TWButton>
            </a>
        </div>
    );
};
