import Page from '@optionswatch/client/components/layout/page';
import { usePageTitle } from '@optionswatch/client/hooks';

import TrendsAI from '../components/pages/trends-ai';
import { TrendsAlertTypeA0 } from '@optionswatch/common';
import { prefetchedPricePredictionDataAtom, prefetchedStocksDataAtom } from '../atom/trends-ai';
import { useHydrateAtoms } from 'jotai/utils';
import { getStocksDataByTrendAlertType } from '../atom/trends-ai/util';
import { getPricePredictionData } from '../atom/visualizer';
import { authSubscribedAtom } from '../atom/global';
import { useAtomValue } from 'jotai';
import { SubscriptionBanner } from '../components/common/subscription-banner';
import { useSession } from '../context/SessionProvider';
import { Spinner } from '../ui';

function TrendsAiPage({ stocksData, pricePredictionData }) {
    const { session, authStatus } = useSession();
    const { title, metaDataTitle } = usePageTitle();
    const isSubActive = useAtomValue(authSubscribedAtom);

    useHydrateAtoms([
        [prefetchedStocksDataAtom, stocksData],
        [prefetchedPricePredictionDataAtom, pricePredictionData]
    ]);

    return authStatus === 'loading' ? (
        <div className="flex items-center justify-center w-screen h-screen">
            <Spinner className="m-auto" />
        </div>
    ) : (
        <Page title={title} metaDataTitle={metaDataTitle}>
            {!!session && (
                <>
                    {!isSubActive && <SubscriptionBanner />}
                    <TrendsAI />
                </>
            )}
        </Page>
    );
}

TrendsAiPage.requireAuth = true;

const getDefaultWidgetStocksData = async () => {
    const stocksData = {};

    // do not preload BREAKOUT for now
    const trendAlertsTypes = [
        TrendsAlertTypeA0.BUY,
        // TrendsAlertTypeA0.BREAKOUT,
        TrendsAlertTypeA0.EXIT
        // TrendsAlertTypeA0.BUY_MINUS,
    ];
    for (const trendAlertType of trendAlertsTypes) {
        const data = await getStocksDataByTrendAlertType(0, trendAlertType);
        stocksData[trendAlertType] = data;
    }

    return stocksData;
};

const getDefaultPricePredictionData = async (tickers) => {
    const pricePredictionData = {};

    for (const ticker of tickers) {
        const data = await getPricePredictionData({
            ticker,
            authSessionToken: process.env.NEXT_PUBLIC_SECRET_INTEGRATION_KEY,
            fromDate: '2022-01-01',
            saveInPopularTickers: 'false'
        });

        pricePredictionData[ticker] = data;
    }

    return pricePredictionData;
};

export async function getStaticProps() {
    const stocksData = (await getDefaultWidgetStocksData()) || null;

    const firstTickersForEachCategory: Array<string> = [];

    if (stocksData) {
        Object.keys(stocksData).forEach((category) => {
            const id = stocksData[category].pages[0]?.data[0]?.id;
            if (id) {
                firstTickersForEachCategory.push(id);
            }
        });
    }

    const pricePredictionData = firstTickersForEachCategory.length
        ? await getDefaultPricePredictionData(firstTickersForEachCategory)
        : null;

    return { props: { stocksData, pricePredictionData }, revalidate: 30 };
}

export default TrendsAiPage;
