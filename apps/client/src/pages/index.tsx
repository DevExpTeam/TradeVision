import { HomepageStockData, PricePredictionData, TOP_5_TICKERS } from '@optionswatch/common';
import { useQuery } from '@tanstack/react-query';
import { getLastPriceData, getPricePredictionData } from '../atom/visualizer';
import Footer from '../components/layout/footer';
import Header from '../components/layout/header';
import { DocHead } from '../components/layout/page';
import WelcomePage from '../components/pages/home/welcome';
import moment from 'moment';

const title = 'TradeVision: Buy Alerts | Trade Tracker | Options Calculator';
const description =
    "Optimize your trading with TradeVision's advanced option strategy tools and options profit calculator. Access real-time analytics and expert insights to make informed decisions and maximize your trading success.";

interface IProps {
    pricePredictionData: Array<PricePredictionData>;
    stocksData: Record<string, HomepageStockData>;
}
function Index({ pricePredictionData, stocksData }: IProps) {
    useQuery({
        queryKey: ['homepage-stock-data-map'],
        queryFn: () => getLastPriceData(TOP_5_TICKERS),
        initialData: stocksData,
        refetchInterval: 30 * 1000,
        refetchOnMount: false
    });

    useQuery({
        queryKey: ['homepage-price-prediction-data'],
        queryFn: getPricePredictionTop3TickersData,
        initialData: pricePredictionData,
        refetchInterval: 30 * 1000,
        refetchOnMount: false
    });

    return (
        <>
            <DocHead title={title} metaDataTitle={title} description={description} winInnerHeight={0} />
            <div className="bg-palette-black text-palette-white light:bg-white light:text-palette-black">
                <Header />
                <WelcomePage />
                <Footer />
            </div>
        </>
    );
}

const getPricePredictionTop3TickersData = async () => {
    const pricePredictionData: Array<PricePredictionData> = [];
    const fromDate = moment().subtract(2, 'years').format('YYYY-MM-DD');

    for (const ticker of TOP_5_TICKERS.slice(0, 3)) {
        const data = await getPricePredictionData({
            ticker,
            saveInPopularTickers: 'false',
            fromDate
        });
        if (data.predictionData && data.priceData && data.metadata) {
            pricePredictionData.push(data);
        }
    }

    return pricePredictionData.length ? pricePredictionData : null;
};

export async function getStaticProps() {
    const pricePredictionData = await getPricePredictionTop3TickersData();
    const stocksData = (await getLastPriceData(TOP_5_TICKERS)) || null;

    return { props: { pricePredictionData, stocksData }, revalidate: 30 };
}
export default Index;
