import Link from 'next/link';
import { useState } from 'react';

import { ClientRoutes } from '@optionswatch/common';

import Image from 'next/image';
import { ReactComponent as FireIcon } from '../../../../../../public/images/fire.svg';
import { TWButton } from '../../../../../ui';
import { TWSwitch } from '../../../../../ui/switch';
import { trackCTAClick } from '../../../../../utils/analytics';

export const Pricing = () => {
    const [isAnnualPlan, setIsAnnualPlan] = useState(true);

    return (
        <>
            <h2 className="md:text-5xl text-2xl text-center font-semibold mb-3">{`Pricing`}</h2>
            <div className="flex items-center justify-center z-1 gap-3">
                <p className="md:text-lg text-palette-gray-400 light:text-palette-gray-600 whitespace-break-spaces text-center">
                    Annual discount (save 20%)
                </p>
                <TWSwitch checked={isAnnualPlan} onCheckedChange={() => setIsAnnualPlan((prev) => !prev)} />
            </div>
            <div className="flex md:justify-between text-palette-white p-0 md:mt-10 mt-8 md:rounded-none rounded-[36px] relative md:w-[800px] md:max-w-[800px] md:h-[320px] md:bg-[url('/images/new-price-card.png')] light:md:bg-[url('/images/new-price-card-light.png')] bg-[size:100%_100%] sm:max-w-[700px] justify-center w-[95%] bg-[url('/images/new-price-card-mobile.png')] light:bg-[url('/images/new-price-card-mobile-light.png')]">
                <div className="md:flex flex-col h-full gap-4 hidden p-8 pr-0">
                    <h3 className="text-4xl font-semibold leading-11 flex-1 whitespace-break-spaces">{`Start your trading\njourney today`}</h3>
                    <FireIcon />
                    <p className="font-medium leading-5 text-left text-sm">
                        Won&apos;t be charged in the first 7 days. Cancel anytime.
                        <br></br>
                        ** Discounted rates will be applied every month / year
                    </p>
                </div>
                <div className="md:block hidden absolute top-1/2 left-1/2 translate-[-50%] rounded-2xl backdrop-blur-2xl shadow-2xl p-3">
                    <Image alt="logo" src={'/new-logo-no-text.svg'} width={32} height={32} />
                </div>
                <div className="flex flex-col items-center md:justify-baseline justify-end h-full md:w-1/2 w-full text-start whitespace-break-spaces md:p-8 md:pt-10 p-7 pt-0">
                    <div className="md:hidden block rounded-b-2xl backdrop-blur-2xl shadow-2xl p-3">
                        <Image alt="logo" src={'/new-logo-no-text.svg'} width={32} height={32} />
                    </div>
                    <div className="bg-palette-black/20 light:bg-white/20 rounded-full px-4 py-1 text-base mb-2 mt-4">
                        Premium Tier
                    </div>
                    {isAnnualPlan ? (
                        <div className="flex items-center gap-2 w-full justify-center">
                            <h3 className="relative text-palette-black/20 light:text-white/20 text-6xl font-semibold leading-22 after:content-[''] after:absolute after:top-1/2 after:-translate-y-1/2 after:left-[-4px] after:w-[calc(100%+8px)] after:h-[2px] after:rounded-[2px] after:bg-white">
                                $39
                            </h3>
                            <h3 className="relative text-white text-6xl font-semibold leading-22">$16</h3>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2">
                            <h3 className="relative text-palette-black/20 light:text-white/20 text-6xl font-semibold leading-22 after:content-[''] after:absolute after:top-1/2 after:-translate-y-1/2 after:left-[-4px] after:w-[calc(100%+8px)] after:h-[2px] after:rounded-[2px] after:bg-white">
                                $48
                            </h3>
                            <h3 className="relative text-white text-6xl font-semibold">
                                $19<span className="text-[32px]">.99</span>
                            </h3>
                        </div>
                    )}
                    <p className="text-base font-medium md:mt-3">
                        {isAnnualPlan ? `Charging $192/yearly **\n` : `Charging monthly **\n`}
                    </p>
                    <p className="text-xs mt-1">Tax or VAT charges not included</p>
                    <Link
                        onClick={() => trackCTAClick('within_pricing_card', 'Subscribe')}
                        href={ClientRoutes.SIGN_UP}
                        className="w-fit mt-4"
                    >
                        <TWButton variant="primaryNew" size={'lg'}>
                            Subscribe
                        </TWButton>
                    </Link>
                </div>
            </div>
            <div className="relative md:w-[800px] md:max-w-[800px] h-[160px] md:bg-[url('/images/new-price-card-shadow.png')] light:md:bg-[url('/images/new-price-card-shadow-light.png')] bg-[size:100%_100%] sm:max-w-[700px] justify-center w-[95%] bg-[url('/images/new-price-card-shadow-mobile.png')] light:bg-[url('/images/new-price-card-shadow-mobile-light.png')]"></div>
        </>
    );
};
