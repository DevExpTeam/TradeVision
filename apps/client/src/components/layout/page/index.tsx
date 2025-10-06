// import { Container, SxProps } from '@mui/material';
import { tickerNameListAggAtom } from '@optionswatch/client/atom/screener';
import Footer from '@optionswatch/client/components/layout/footer';
import Header from '@optionswatch/client/components/layout/header';
// import { Body, CustomContainer, LeftPanel, Main } from '@optionswatch/client/components/layout/page/styled';
import Tabbar from '@optionswatch/client/components/layout/tabbar';
// import DefaultSnackbar from '@optionswatch/client/components/mui/snackbar';
import { useSession } from '@optionswatch/client/context/SessionProvider';
import { useIsMobilePhone } from '@optionswatch/client/hooks';
import { filterScreenerRows } from '@optionswatch/client/utils/screener';
import { ClientRoutes } from '@optionswatch/common';
import { getNowEpoch } from '@optionswatch/utils';
import { isOptionsUrl } from '@optionswatch/utils';
import { getTickerNameListApi } from '@optionswatch/utils';
import { useAtom, useSetAtom } from 'jotai';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { Fragment, ReactNode, useEffect, useMemo, useState } from 'react';
import { clsx } from 'clsx';
import { Toaster, useToast } from '@optionswatch/client/ui';
import { cn } from '@optionswatch/client/utils/cn';

export interface PageProps {
    children?: ReactNode;
    title?: string;
    description?: string;
    metaDataTitle?: string;
    scrollable?: boolean;
    isSuffix?: boolean;
    authenticationRequired?: boolean;
    isLargeFooter?: boolean;
    isNewDesignPage?: boolean;
    isNotDisplayTabBar?: boolean;
    hideFooter?: boolean;
    className?: string;
    isTable?: boolean;
}

export function DocHead({
    title,
    description: propsDescription,
    metaDataTitle,
    isSuffix = false,
    winInnerHeight
}: Pick<PageProps, 'title' | 'metaDataTitle' | 'isSuffix' | 'description'> & { winInnerHeight: number }) {
    let finalTitle = title || 'TradeVision.io';
    let finalMetaDataTitle = metaDataTitle || title;
    if (isSuffix) {
        finalTitle = `${finalTitle} | TradeVision`;
        finalMetaDataTitle = `${finalMetaDataTitle} | TradeVision`;
    }
    const description =
        propsDescription ||
        'Options trading tool that combines a stock screener with an options profit calculator and visualizer.';
    const imageLink = process.env.NEXT_PUBLIC_OG_IMAGE_LINK || '/og-image.png';

    return (
        <Head>
            <meta charSet="utf-8" />
            <meta
                name="viewport"
                content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, interactive-widget=resizes-content"
            />
            <title>{finalTitle}</title>
            <link rel="icon" href="/favicon.ico" />

            {/* General */}
            <meta name="title" content={finalMetaDataTitle} />
            <meta name="description" content={description} />
            <meta name="image" content={imageLink} />
            <meta
                name="keywords"
                content="option strategy,options profit calculator,options trading,visualizer,profit calculation"
            />
            <meta name="robots" content="index,follow" />
            {/* Google */}
            <meta itemProp="name" content={finalMetaDataTitle} />
            <meta itemProp="description" content={description} />
            <meta itemProp="image" content={imageLink} />
            {/* Twitter */}
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={finalMetaDataTitle} />
            <meta name="twitter:description" content={description} />
            <meta name="twitter:image" content={imageLink} />
            {/* Open Graph */}
            <meta property="og:url" content={'https://www.tradevision.io'} />
            <meta property="og:type" content="website" />
            <meta property="og:title" content={finalMetaDataTitle} />
            <meta property="og:image" content={imageLink} />
            <meta property="og:description" content={description} />

            <meta name="apple-mobile-web-app-capable" content="yes" />
            <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
            <link rel="apple-touch-icon" sizes="57x57" href="/apple-touch-icon-57x57.png" />
            <link rel="apple-touch-icon" sizes="72x72" href="/apple-touch-icon-72x72.png" />
            <link rel="apple-touch-icon" sizes="76x76" href="/apple-touch-icon-76x76.png" />
            <link rel="apple-touch-icon" sizes="114x114" href="/apple-touch-icon-114x114.png" />
            <link rel="apple-touch-icon" sizes="120x120" href="/apple-touch-icon-120x120.png" />
            <link rel="apple-touch-icon" sizes="144x144" href="/apple-touch-icon-144x144.png" />
            <link rel="apple-touch-icon" sizes="152x152" href="/apple-touch-icon-152x152.png" />
            <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon-180x180.png" />

            <link rel="manifest" href="/manifest.json" />
            {/* <link rel="stylesheet" href="/add-to-homescreen/index.css" /> */}
            <style type="text/css">{`:root {--win-inner-height: ${winInnerHeight}px; --sab: env(safe-area-inset-bottom)}`}</style>
        </Head>
    );
}

function Page(props: PageProps) {
    const { toast } = useToast();
    const [{ tickerNameListExpiration }, setTickerNameList] = useAtom(tickerNameListAggAtom);

    const {
        title,
        metaDataTitle,
        children,
        scrollable,
        authenticationRequired,
        isNewDesignPage,
        isLargeFooter,
        isNotDisplayTabBar,
        isTable,
        className,
        hideFooter
    } = props;
    const router = useRouter();
    const { session, authStatus } = useSession();
    const isMobilePhone = useIsMobilePhone();
    const [winInnerHeight, setWinInnerHeight] = useState(typeof window !== 'undefined' ? window.innerHeight : 0);
    const isHomepage = useMemo(() => router.asPath === '/' || !!router.asPath.split('#')[1], [router]);

    useEffect(() => {
        const resetWinInnerHeight = () => {
            setWinInnerHeight(window.innerHeight);
        };
        window.addEventListener('resize', resetWinInnerHeight, false);

        if (!tickerNameListExpiration || (tickerNameListExpiration && getNowEpoch() > tickerNameListExpiration)) {
            getTickerNameListApi().then((res) => {
                const { data: tickerNameList } = res;
                if (tickerNameList) {
                    setTickerNameList(filterScreenerRows(tickerNameList.rows));
                }
            });
        }
        return () => {
            window.removeEventListener('resize', resetWinInnerHeight);
        };
    }, []);

    useEffect(() => {
        if (isOptionsUrl(router.query) && authStatus != 'loading' && !session?.user) {
            toast({
                description:
                    'Please create an account or Log In with your email to get access to the page you are trying to reach',
                variant: 'warning'
            });
            // setSignInRequired();
        }

        if (authenticationRequired && authStatus != 'loading' && !session?.user) {
            if (typeof window !== 'undefined') {
                router.replace(ClientRoutes.BASE_URL);
                toast({
                    description:
                        'Please create an account or Log In with your email to get access to the page you are trying to reach',
                    variant: 'warning'
                });
                // setSignInRequired();
            }
        }
    }, [router, authStatus]);

    return (
        <Fragment>
            <DocHead
                title={
                    isHomepage
                        ? 'TradeVision | Trade Options with Ease: Friendly, Simple, Effective'
                        : title
                        ? `${title}`
                        : 'TradeVision'
                }
                metaDataTitle={metaDataTitle}
                winInnerHeight={winInnerHeight}
            />

            <div
                className="group min-h-full relative pt-[62px] flex data-homepage:bg-gray-950 data-large-footer:pb-0 data-large-footer:bg-gray-950 data-mobile:not-data-session:py-0 data-session:pt-0"
                data-homepage={isHomepage || undefined}
                data-large-footer={isLargeFooter || undefined}
                data-mobile={isMobilePhone || undefined}
                data-session={!!session || undefined}
            >
                {/* <Body
                isMobileApp={isMobilePhone && !!session}
                loggedIn={!!session}
                isHomepage={isHomepage}
                isLargeFooter={isLargeFooter}
            > */}

                <div className="w-full group-data-session:not-group-data-mobile:w-[calc(100%-56px)]">
                    {/* <LeftPanel loggedIn={!!session} isMobileApp={isMobilePhone}> */}
                    {!session && <Header isNewDesignPage={isNewDesignPage} />}

                    {/* <Main
                        component={'main'}
                        loggedIn={!!session}
                        scrollable={scrollable}
                        isNewDesignPage={isNewDesignPage}
                        isTable={isTable}
                    > */}

                    <main
                        className={clsx(
                            'mt-4 overflow-x-clip relative data-new-design:min-h-[500px] max-md:mt-0 max-md:mb-0 max-md:data-new-design:min-h-[400px]',
                            !scrollable && [
                                'overflow-hidden not-data-table:pb-4',
                                'h-[calc(100vh-62px-34px-32px)] max-h-[(100vh-62px-34px-32px)]',
                                'data-session:h-[calc(100vh-16px)] data-session:max-h-[calc(100vh-16px)]',
                                'max-md:h-[calc(var(--win-inner-height)-62px-34px-var(--sab))] max-md:max-h-[(100vh-62px-34px-var(--sab))]',
                                'max-md:data-session:h-[calc(var(--win-inner-height)-62px-var(--sab))] max-md:data-session:max-h-[(100vh-62px-var(--sab))]'
                            ]
                        )}
                        data-new-design={isNewDesignPage || undefined}
                        data-session={!!session || undefined}
                        data-table={isTable}
                    >
                        {isMobilePhone ? (
                            <div
                                className={cn('w-full mx-auto box-border px-4 data-homepage:px-0', className)}
                                data-homepage={isHomepage || undefined}
                            >
                                {/* <Container sx={{ padding: isHomepage ? '0' : '0 16px', ...props.containerSx }}> */}
                                {children}
                                {/* </Container> */}
                            </div>
                        ) : (
                            <div
                                className={cn(
                                    'mr-0 ml-auto w-full h-full pl-8 pr-6 data-homepage:pl-0 data-homepage:pr-0',
                                    className
                                )}
                                data-homepage={isHomepage || undefined}
                            >
                                {children}
                            </div>
                            // <CustomContainer isHomepage={isHomepage}>{children}</CustomContainer>
                        )}
                    </main>
                    {/* </Main> */}
                    {!session && <Footer isDisplayLargeFooter={isLargeFooter} />}
                    {/* </LeftPanel> */}
                </div>
                {!!session && !isNotDisplayTabBar && <Tabbar />}
                {/* </Body> */}
            </div>
            {/* <DefaultSnackbar /> */}
            <Toaster />
        </Fragment>
    );
}

export default Page;
