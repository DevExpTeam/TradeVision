import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { useInView } from 'react-intersection-observer';

import { Broker, ClientRoutes } from '@optionswatch/common';

import { TrendsDisclaimer } from '@optionswatch/client/components/common/trends-disclaimer';
import FAQ from './FAQ';
import { Features } from './Features';
import { Pricing } from './Pricing';
import { Widget } from './Widget';

import { useAtomValue } from 'jotai';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { ReactComponent as ArrowIcon } from '../../../../../public/images/arrow.svg';
import { isDarkAtom } from '../../../../atom/global/theme';
import { useIsMobilePhone } from '../../../../hooks/common';
import { TWButton } from '../../../../ui';
import { trackCTAClick } from '../../../../utils/analytics';
import { cn } from '../../../../utils/cn';
import { ReviewsSlider } from './ReviewSlider/index';
import { useSession } from '@optionswatch/client/context/SessionProvider';

// can't use the config from the /pages/trends/config since we've got dependency cycle conflict
export const brokerOptions = [
    {
        label: 'Interactive Brokers',
        value: Broker.INTERACTIVE_BROKERS,
        // logoPath: '/images/brokers/interactive-brokers.png'
        logoLight: '/images/brokers/light/03.png',
        logoDark: '/images/brokers/dark/03.png'
    },
    {
        label: 'Charles Schwab',
        value: Broker.SCHWAB,
        // logoPath: '/images/brokers/charles-schwab.png'
        logoLight: '/images/brokers/light/04.png',
        logoDark: '/images/brokers/dark/04.png'
    },
    {
        label: 'ThinkorSwim',
        value: Broker.THINKORSWIM,
        // logoPath: '/images/brokers/tos.png'
        logoLight: '/images/brokers/light/01.png',
        logoDark: '/images/brokers/dark/01.png'
    },
    {
        label: 'Fidelity',
        value: Broker.FIDELITY,
        // logoPath: '/images/brokers/fidelity.png'
        logoLight: '/images/brokers/light/02.png',
        logoDark: '/images/brokers/dark/02.png'
    },
    {
        label: 'Robinhood',
        value: Broker.ROBINHOOD,
        // logoPath: '/images/brokers/robinhood.png'
        logoLight: '/images/brokers/light/05.png',
        logoDark: '/images/brokers/dark/05.png'
    },
    // {
    //     label: 'E*Trade',
    //     value: Broker.ETRADE,
    //     // logoPath: '/images/brokers/etrade.png',
    //     // logoLight: '/images/brokers/light/03.png',
    //     // logoDark: '/images/brokers/dark/03.png',
    //     disabled: true
    // },
    {
        label: 'Tastytrade',
        value: Broker.TASTYTRADE,
        // logoPath: '/images/brokers/tastytrade.png'
        logoLight: '/images/brokers/light/06.png',
        logoDark: '/images/brokers/dark/06.png'
    },
    {
        label: 'Webull',
        value: Broker.WEBULL,
        // logoPath: '/images/brokers/webull.png'
        logoLight: '/images/brokers/light/07.png',
        logoDark: '/images/brokers/dark/07.png'
    },
    {
        label: 'Trading212',
        value: Broker.TRADING212,
        // logoPath: '/images/brokers/trading212.png'
        logoLight: '/images/brokers/light/08.png',
        logoDark: '/images/brokers/dark/08.png'
    }
];

const ContentWrapper = ({ children, useBgImage = false, className = '', ...restProps }) => {
    const baseClasses = 'max-w-[1240px] self-center w-full md:px-6 px-4 relative bg-inherit';
    const indexClasses = "data-[index='2']:z-8 data-[index='3']:z-6 data-[index='4']:z-4 data-[index='5']:z-2";
    return (
        <div className={cn('content-wrapper group', baseClasses, indexClasses, className)} {...restProps}>
            {children}
        </div>
    );
};

const PageContainer = ({ children, isLoading = false, className = '', ...props }) => {
    return (
        <div
            className={`flex flex-col w-full h-full font-rethink-sans relative select-none scroll-smooth min-h-[calc(100vh-80px)] overflow-x-clip bg-palette-black light:bg-white ${
                isLoading ? 'pt-20 justify-center items-center' : ''
            } ${className}`}
            {...props}
        >
            {children}
        </div>
    );
};

const CTAButton = ({ children, ...props }) => (
    <TWButton variant="primaryNew" className="min-w-0 max-w-[300px]" size={'lg'} {...props}>
        {children}
    </TWButton>
);

function WelcomePage() {
    const ref = useRef<HTMLElement>();
    const router = useRouter();
    const isMobile = useIsMobilePhone();
    const { ref: intersectionObserverRef, inView } = useInView();

    const { session } = useSession();

    const isDark = useAtomValue(isDarkAtom);

    useEffect(() => {
        if (session?.user?.id) {
            router.replace(isMobile ? ClientRoutes.SCREENER : ClientRoutes.TRENDS_AI);
        }
    }, [session, isMobile]);

    return (
        <PageContainer isLoading={false}>
            <>
                <section className="relative md:bg-[url('/new-landing-bg.svg')] light:md:bg-[url('/new-landing-bg-light.svg')] bg-bottom md:bg-[size:auto_1050px] bg-no-repeat pt-31 bg-[url('/new-landing-bg-mobile.png')] bg-contain text-white light:text-palette-black">
                    <div>
                        <ContentWrapper ref={ref} className="mx-auto">
                            <div className={`flex flex-col gap-2 items-center z-[2000] md:mt-0`}>
                                <h1 className="font-semibold tracking-[-0.3px] whitespace-break-spaces text-center font-[Rethink_Sans] md:text-[64px] md:leading-[72px] text-[32px] leading-[42px]">
                                    {'The Ultimate Tool\n for Stock & Options Traders'}
                                </h1>
                            </div>
                            <div className={`flex flex-col`}>
                                <Link
                                    href={ClientRoutes.SIGN_UP}
                                    onClick={() => trackCTAClick('under_header', 'Get started for free')}
                                    className="block w-fit md:mt-10 mt-8 mx-auto"
                                >
                                    <CTAButton>Get started for free</CTAButton>
                                </Link>
                            </div>
                            <div className="flex flex-col gap-2 items-center z-[2000] mb-8 md:mt-10 mt-8 text-palette-gray-400 light:text-palette-gray-600">
                                <div className="flex items-center gap-3">
                                    <span className="text-[24px] text-palette-gray-500 light:text-palette-gray-300 font-[Rethink_Sans] font-bold relative after:content-[''] after:absolute after:top-1/2 after:-translate-y-1/2 after:left-[-4px] after:w-[calc(100%+8px)] after:h-[2px] after:rounded-[2px] after:bg-white light:after:bg-palette-black">
                                        $48.99
                                    </span>
                                    <span className="text-[24px] font-[Rethink_Sans] font-bold text-white light:text-palette-black">
                                        $19.99 / MONTH
                                    </span>
                                </div>
                                <span className="md:text-xs mt-2">Tax or VAT charges not included</span>
                            </div>
                        </ContentWrapper>

                        <ContentWrapper className="mx-auto md:pb-20 pb-10 md:px-6 px-2">
                            <div ref={intersectionObserverRef}>
                                {isMobile ? (
                                    <div className=" flex gap-8 p-2 rounded-xl bg-palette-blue-300/8 light:bg-palette-blue-200/8 backdrop-blur-2xl border border-white/4">
                                        <Image
                                            className="w-full h-auto rounded-md"
                                            priority
                                            src={isDark ? '/images/widget-demo.png' : '/images/widget-demo-light.png'}
                                            alt="Widget"
                                            width={343}
                                            height={224}
                                        />
                                    </div>
                                ) : (
                                    <Widget />
                                )}
                            </div>
                        </ContentWrapper>
                        {/* <div className="flex py-10 justify-center">
                        <Link
                            onClick={() => trackCTAClick('below_charts_section', 'Start for free')}
                            className="block w-fit mx-auto"
                            href={ClientRoutes.SIGN_UP}
                        >
                            <CTAButton>Start for free</CTAButton>
                        </Link>
                    </div> */}
                    </div>
                </section>
                <section className="md:py-20 py-10 bg-gradient-to-b from-palette-blue-800 light:from-palette-blue-100 to-palette-black light:to-white">
                    <ContentWrapper id="trades" className="mx-auto">
                        <div className="relative z-auto flex flex-col items-center font-[Rethink_Sans]">
                            <h2 className="md:text-5xl text-2xl text-center text-white light:text-palette-black font-semibold mb-3">{`Stay on Top of Every Trade`}</h2>
                            <p className="text-sm md:text-lg text-palette-gray-400 light:text-palette-gray-600 whitespace-break-spaces text-center">{`Know where you stand at all times. Track your stock and option trades with\na complete live and historical overview.`}</p>
                            <Image
                                priority
                                src="/images/trades-demo.png"
                                alt="Widget"
                                width={936}
                                height={481}
                                className="md:mt-10 mt-8 h-auto"
                            />
                        </div>
                    </ContentWrapper>
                </section>
                <section className="md:py-20 py-10">
                    <ContentWrapper className="mx-auto">
                        <div className="w-full rounded-3xl md:p-10 p-8 border border-palette-gray-700 light:border-palette-gray-100 md:bg-[url('/supported-platforms-bg.png')] light:md:bg-[url('/supported-platforms-bg-light.png')] bg-cover bg-[url('/supported-platforms-bg-mobile.png')] light:bg-[url('/supported-platforms-bg-mobile-light.png')] bg-center bg-no-repeat">
                            <h3 className="font-semibold md:text-[32px] text-2xl leading-none text-center mb-1">
                                Supported Platforms
                            </h3>
                            <p className="text-sm leading-5.25 text-palette-gray-400 light:text-palette-gray-600 text-center ">
                                More coming soon
                            </p>
                            <div className="flex w-full items-center md:mt-6 mt-4 flex-wrap justify-center gap-x-10 md:gap-x-10 gap-y-2">
                                {brokerOptions.map((item) => (
                                    <div key={item.value} className="flex justify-center w-25">
                                        <Image
                                            src={isDark ? item.logoDark : item.logoLight}
                                            width={100}
                                            height={56}
                                            alt={item.label}
                                            title={item.label}
                                            className="w-auto h-auto max-h-full"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </ContentWrapper>
                </section>

                {/* <ContentWrapper id="product" useGlow>
                    <IntroductionSection>
                        <Typography variant="h2">
                            {`TrendsAI vs Buy & Hold `}
                            <Link href="#disclaimer">
                                <span>*</span>
                            </Link>
                        </Typography>
                        <Typography variant="body1">{`3 Jan 2022 to 10 Sep 2024`}</Typography>
                        <TrendsAiTable />
                    </IntroductionSection>
                </ContentWrapper> */}
                <Link
                    onClick={() => trackCTAClick('below_testimonials_section', 'Try for free')}
                    className="block w-fit mx-auto md:py-0 py-10"
                    href={ClientRoutes.SIGN_UP}
                >
                    <CTAButton>Try for free</CTAButton>
                </Link>

                <section className="md:py-20 py-10">
                    <ContentWrapper className="mx-auto">
                        <div className="flex flex-col items-center font-[Rethink_Sans]">
                            <h2 className="md:text-5xl text-2xl text-center text-white light:text-palette-black font-semibold mb-3">{`Hear from our traders`}</h2>
                            <p className="text-sm md:text-lg text-palette-gray-400 light:text-palette-gray-600 whitespace-break-spaces text-center">{`See why serious traders trust TradeVision to gain a competitive edge.`}</p>
                        </div>
                    </ContentWrapper>
                    <ReviewsSlider />
                </section>

                <section id="pricing" className="md:pt-20 pt-10">
                    <ContentWrapper className="mx-auto">
                        <div className="flex flex-col items-center font-[Rethink_Sans] text-palette-white light:text-palette-black">
                            <Pricing />
                        </div>
                    </ContentWrapper>
                </section>

                <section
                    id="features"
                    className="bg-[url('/images/new-features-bg.png')] md:bg-[size:auto_80%] bg-[size:250%_auto] bg-no-repeat md:bg-center bg-[position:50%_500px] md:pb-20 pb-10"
                >
                    <ContentWrapper className="mx-auto">
                        <div className="relative flex flex-col items-center text-center font-rethink-sans">
                            <h2 className="md:text-5xl text-2xl text-center text-white light:text-palette-black font-semibold mb-3 md:whitespace-break-spaces">
                                Trade Options with an Edge:
                                <br />
                                Get Wall Street Quality Data Now
                            </h2>
                            <span className="font-medium  md:text-lg text-sm text-palette-gray-400 light:text-palette-gray-600 whitespace-break-spaces">
                                We have worked for Wall Street Banks and know banks have a information
                                {isMobile ? ' ' : <br />}
                                edge over you. It’s time to level the playing field.
                            </span>

                            <Features />
                        </div>
                    </ContentWrapper>
                </section>

                <section
                    id="faq"
                    className="bg-gradient-to-b md:bg-[size:100%_700px] bg-[size:100%_500px] bg-no-repeat from-palette-blue-800 to-palette-black light:from-palette-blue-100 light:to-white md:py-20 py-10"
                >
                    <ContentWrapper className="mx-auto">
                        <div className="flex flex-col items-center font-rethink-sans">
                            <h2 className="md:text-5xl text-2xl text-center text-white light:text-palette-black font-semibold mb-3">
                                Questions? Answers.
                            </h2>
                            <p className="text-sm md:text-lg text-palette-gray-400 light:text-palette-gray-600 text-center">
                                Simplify your journey with quick, informative answers.
                            </p>
                            <FAQ />
                        </div>
                    </ContentWrapper>
                </section>

                <section
                    id="disclaimer"
                    className="border-t border-palette-gray-700 light:border-palette-gray-100 py-12"
                >
                    <ContentWrapper className="mx-auto">
                        <div className="mx-auto max-w-[800px]">
                            <TrendsDisclaimer />
                        </div>
                    </ContentWrapper>
                </section>
            </>
            <div
                className={cn(
                    'flex items-center justify-center w-14 h-14 rounded-2xl fixed bottom-22 left-4 cursor-pointer z-[1000] bg-gradient-to-r from-white/[0.08] light:from-palette-black/[0.08] to-transparent hover:bg-gradient-to-r hover:from-gray-500/60 hover:to-gray-500/20 transition-all duration-200 ease-in  animate-in fade-in',
                    inView && 'animate-out fade-out invisible'
                )}
                title="Scroll to top"
                onClick={() => {
                    if (typeof window === 'undefined') return;
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
            >
                <ArrowIcon />
            </div>
        </PageContainer>
    );
}

export default WelcomePage;
