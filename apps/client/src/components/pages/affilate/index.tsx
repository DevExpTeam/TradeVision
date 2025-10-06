import React from 'react';
import { FeatureCard } from '@optionswatch/client/components/pages/affilate/components/feature-card';
import { AffiliateTitle } from '@optionswatch/client/components/pages/affilate/components/title';
import { AFFILIATE_FEATURES } from '@optionswatch/client/components/pages/affilate/constants';
import FaqAffiliate from '@optionswatch/client/components/pages/affilate/components/faq-affiliate';
import Page from '@optionswatch/client/components/layout/page';

function Affiliate() {
    return (
        <Page title="Affiliate | TradeVision" isLargeFooter={true} scrollable={true} isNewDesignPage={true}>
            <div className="v-flex items-center">
                <AffiliateTitle />
                <div className="flex gap-[33px] items-center justify-between mb-[76px] max-md:mb-0 max-md:flex-col">
                    {AFFILIATE_FEATURES.map(({ title, description, image }) => (
                        <FeatureCard key={title} image={image} title={title} description={description} />
                    ))}
                </div>
                <section className="w-full px-6 relative overflow-hidden" id="faq">
                    <div className="v-flex items-center mt-[100px]">
                        <span className="font-rethink-sans text-4xl font-semibold">Questions? Answers.</span>
                        <span className="font-rethink-sans text-lg text-gray-400">
                            How does TradeVision&apos;s affiliate program work?
                        </span>
                        <FaqAffiliate />
                    </div>
                </section>
            </div>
        </Page>
    );
}

export default Affiliate;
