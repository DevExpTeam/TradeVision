import '@fontsource/inter/300.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/700.css';
import '@optionswatch/client/../public/add-to-homescreen/index.css';
import { AuthProvider } from '@optionswatch/client/context/AuthProvider';
import * as gtag from '@optionswatch/client/gtag';
import { GA_MEASUREMENT_ID } from '@optionswatch/client/gtag';
import { useUpdateMarketStatus } from '@optionswatch/client/hooks';
import InternalServerError from '@optionswatch/client/pages/500';
import { ErrorLevel, ErrorLevelTag } from '@optionswatch/client/sentry';
import { Scope } from '@sentry/browser';
import { ErrorBoundary } from '@sentry/nextjs';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { Provider } from 'jotai';
import { queryClientAtom } from 'jotai-tanstack-query';
import { useHydrateAtoms } from 'jotai/react/utils';
import { NextPage } from 'next';
import { AppProps } from 'next/app';
import { useRouter } from 'next/router';
import Script from 'next/script';
import { FunctionComponent, useEffect } from 'react';
import '../../globals.css';
// import { DevTools } from 'jotai-devtools';

declare global {
    interface Rewardful {
        referral: any;
    }
    interface Window {
        AddToHomeScreen: any;
        rewardful: any;
        fbq: (...args: any[]) => void;
        Rewardful: Rewardful;
        displayPreferenceModal: () => void;
    }
}

const MetaPixel = () => {
    const FB_PIXEL_ID = process.env.NEXT_PUBLIC_FB_PIXEL_ID;

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const urlParams = new URLSearchParams(window.location.search);
            const fbclid = urlParams.get('fbclid');

            if (fbclid) {
                localStorage.setItem('fbclid', fbclid);
            }
        }
    }, []);

    return (
        <>
            <Script
                id="fb-pixel"
                strategy="afterInteractive"
                dangerouslySetInnerHTML={{
                    __html: `
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${FB_PIXEL_ID}');
          `
                }}
            />

            <noscript>
                <img
                    height="1"
                    width="1"
                    style={{ display: 'none' }}
                    src={`https://www.facebook.com/tr?id=${FB_PIXEL_ID}&ev=PageView&noscript=1`}
                />
            </noscript>
        </>
    );
};

function UpdateMarketStatus() {
    useUpdateMarketStatus();

    return <></>;
}

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            refetchOnWindowFocus: false,
            refetchOnReconnect: false,
            refetchOnMount: false
        }
    }
});

const HydrateAtoms = ({ children }: any) => {
    useHydrateAtoms([[queryClientAtom, queryClient]]);
    return children;
};

export type NextApplicationPage<P = any, IP = P> = NextPage<P, IP> & {
    requireAuth?: boolean;
};

const MyApp: FunctionComponent<AppProps> = (props) => {
    const { Component, pageProps }: { Component: NextApplicationPage; pageProps: any } = props;
    const router = useRouter();

    const onPageError = (scope: Scope, _: Error | null, stack: string | null) => {
        scope.setTags({ [ErrorLevelTag]: ErrorLevel.Page });
        scope.setExtra('data', { stack });
    };

    useEffect(() => {
        const { coupon } = router.query;

        if (coupon) {
            const cC = Array.isArray(coupon) ? coupon[0] : coupon;
            localStorage.setItem('coupon', cC);
        }
        if (typeof window !== 'undefined') {
            const url = window.location.href;
            const queryString = url.split('?')[1];
            const queryParams: { [key: string]: string } = {};
            if (queryString) {
                const pairs = queryString.split('&');
                pairs.forEach((pair) => {
                    const [key, value] = pair.split('=');
                    queryParams[key] = value;
                });
            }
            localStorage.setItem('params', JSON.stringify(queryParams));
        }
    }, [router?.query]);

    useEffect(() => {
        const handleRouteChange = (url: string) => {
            gtag.pageview(url);
        };

        router.events.on('routeChangeComplete', handleRouteChange);

        return () => {
            router.events.off('routeChangeComplete', handleRouteChange);
        };
    }, [router.events]);

    return (
        <>
            {/* Should be the first script loaded */}
            <Script
                type="text/javascript"
                src="https://app.termly.io/resource-blocker/e952697c-aa44-44db-967c-7757a73678d7"
            />

            <QueryClientProvider client={queryClient}>
                <Provider>
                    <HydrateAtoms>
                        <MetaPixel />
                        <ErrorBoundary
                            beforeCapture={onPageError}
                            fallback={({ eventId }) => <InternalServerError eventId={eventId} />}
                        >
                            <UpdateMarketStatus />
                            <AuthProvider Component={Component} pageProps={pageProps} />
                        </ErrorBoundary>
                    </HydrateAtoms>
                </Provider>
                <ReactQueryDevtools />
            </QueryClientProvider>

            <Script strategy="lazyOnload" id="data-layer">
                {`
                    (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
                    new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
                    j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
                    'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
                    })(window,document,'script','dataLayer','${process.env.NEXT_PUBLIC_USER_TRACKING_GTM}')
                `}
            </Script>
            <Script strategy="lazyOnload" src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`} />
            <Script id="ga-tag" strategy="lazyOnload">
                {`
                    window.dataLayer = window.dataLayer || [];
                    function gtag(){dataLayer.push(arguments);}
                    gtag('js', new Date());
                    gtag('config', '${GA_MEASUREMENT_ID}', { page_path: window.location.pathname, });
                `}
            </Script>
            <noscript>
                <iframe
                    src={`https://www.googletagmanager.com/ns.html?id=${process.env.NEXT_PUBLIC_USER_TRACKING_GTM}`}
                    height="0"
                    width="0"
                    style={{ display: 'none', visibility: 'hidden' }}
                />
            </noscript>
            {/* <Script src="/add-to-homescreen/index.js" onLoad={onLoadHandle}></Script> */}
        </>
    );
};

export default MyApp;
