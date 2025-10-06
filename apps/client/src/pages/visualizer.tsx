import { authAtom } from '@optionswatch/client/atom/global';
import Page, { DocHead } from '@optionswatch/client/components/layout/page';
import { useIsMobilePhone, usePageTitle } from '@optionswatch/client/hooks';
import { useAtomValue, useSetAtom } from 'jotai';

import {
    _indicatorSwitchAtom,
    axisOverlayAtom,
    chartInitInProgressAtom,
    commissionAtom,
    initialExpirationDateAtom,
    initialOptionLegsAtom,
    intervalAtom,
    localTickerAtom,
    optionStrategyAtom,
    screenerRowAtom
} from '@optionswatch/client/atom/visualizer';
import Visualizer from '@optionswatch/client/components/desktop/desktop-visualizer';
import {
    AxisOverlayType,
    OptionStrategy,
    OptionUrlQueries,
    StockChartInterval,
    TICKER_QUERY
} from '@optionswatch/common';
import { isOptionsUrl, parseOptionUrlQueries } from '@optionswatch/utils';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import MobilePlaceholder from '../components/common/mobile-placeholder';
import { Spinner, useToast } from '../ui';

function VisualizerPage() {
    const isMobilePhone = useIsMobilePhone(835);
    const { session, isLoading } = useAtomValue(authAtom);
    const selectedScreenerRow = useAtomValue(screenerRowAtom);
    const { title, metaDataTitle } = usePageTitle(selectedScreenerRow);
    const setLocalTicker = useSetAtom(localTickerAtom);
    const setOptionStrategy = useSetAtom(optionStrategyAtom);
    const setAxisOverlay = useSetAtom(axisOverlayAtom);
    const setIndicatorSwitch = useSetAtom(_indicatorSwitchAtom);
    const setInterval = useSetAtom(intervalAtom);
    const setInitialOptionLegs = useSetAtom(initialOptionLegsAtom);
    const setInitialExpirationDate = useSetAtom(initialExpirationDateAtom);
    const setCommission = useSetAtom(commissionAtom);

    const setChartInitInProgressAtom = useSetAtom(chartInitInProgressAtom);
    const { toast } = useToast();
    const [isInitParamsLoaded, setIsInitParamsLoaded] = useState(false);

    const router = useRouter();

    useEffect(() => {
        if (!router.query[TICKER_QUERY]) {
            setChartInitInProgressAtom(false);
        }
        if (!isInitParamsLoaded && router.query[TICKER_QUERY]) {
            const handleInitialLoad = async () => {
                try {
                    const optionUrlQueries = router.query as OptionUrlQueries;
                    const {
                        expirationDate,
                        optionStrategy,
                        rawLegs,
                        axisOverlay,
                        indicatorSwitch,
                        interval,
                        commission,
                        roundTrip
                    } = parseOptionUrlQueries(optionUrlQueries);

                    setLocalTicker(router.query[TICKER_QUERY] as string);
                    if (optionStrategy && !(optionStrategy == OptionStrategy.CUSTOM && !rawLegs))
                        setOptionStrategy(optionStrategy);
                    if (axisOverlay) setAxisOverlay(axisOverlay as AxisOverlayType);
                    if (indicatorSwitch) setIndicatorSwitch(indicatorSwitch);
                    if (interval) setInterval(interval as StockChartInterval);
                    if (rawLegs) setInitialOptionLegs(rawLegs);
                    if (expirationDate) setInitialExpirationDate(expirationDate);
                    if (commission && roundTrip) {
                        setCommission({ perContract: parseFloat(commission), roundTrip: roundTrip === 'true' });
                    }
                } catch (e) {
                    toast({
                        description:
                            'We cannot find the trade you have specified. Please check your link and make sure the trade is valid',
                        variant: 'warning'
                    });
                    // setTradeNotExistNotification();
                }
            };
            if (isOptionsUrl(router.query)) {
                handleInitialLoad().catch((e) => console.log('****** ERROR', e));
            }
            setIsInitParamsLoaded(true);
        }
    }, []);

    return (
        <>
            {isMobilePhone && !!session && (
                <Page title={title} metaDataTitle={metaDataTitle} isNotDisplayTabBar hideFooter>
                    <MobilePlaceholder />
                </Page>
            )}
            {!isMobilePhone &&
                !!session &&
                (isLoading ? (
                    <div className="flex items-center justify-center w-screen h-screen">
                        <Spinner />
                    </div>
                ) : (
                    <div className="w-full h-screen bg-palette-black">
                        <DocHead title={title} metaDataTitle={metaDataTitle} winInnerHeight={0} />
                        <Visualizer />
                    </div>
                ))}
        </>
    );
}

VisualizerPage.requireAuth = true;

export default VisualizerPage;
