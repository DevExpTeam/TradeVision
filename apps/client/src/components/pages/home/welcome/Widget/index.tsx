import { homepageSelectedSymbolAtom } from '@optionswatch/client/atom/screener';
import { TrendsAiBacktestSummary } from '@optionswatch/client/components/common/trends-backtest-summary';
import { Chart } from '@optionswatch/client/components/common/trends-widget';
import { HomepageStockData, PricePredictionData } from '@optionswatch/common';
import { useQueryClient } from '@tanstack/react-query';
import { useAtomValue } from 'jotai';
import { useMemo } from 'react';
import { Sidebar } from './Sidebar';

export const Widget = () => {
    const queryClient = useQueryClient();

    const homepageSelectedSymbol = useAtomValue(homepageSelectedSymbolAtom);

    const data = queryClient.getQueryData<PricePredictionData[]>(['homepage-price-prediction-data']);
    const pricePredictionData = useMemo(
        () => data?.find((item) => item.metadata?.symbol === homepageSelectedSymbol),
        [data, homepageSelectedSymbol]
    );
    const metadata = pricePredictionData?.metadata;

    const stockDataMap = queryClient.getQueryData<Record<string, HomepageStockData>>(['homepage-stock-data-map']);
    const stockData = stockDataMap?.[homepageSelectedSymbol];

    return (
        <div className=" flex gap-8 p-6 bg-palette-blue-300/8 light:bg-palette-blue-200/8 backdrop-blur-2xl rounded-4xl border border-white/4">
            <Sidebar />
            {!!pricePredictionData?.priceData && !!stockData && (
                <div className="h-[548px] w-full bg-palette-black light:bg-white border border-palette-gray-700 light:border-palette-gray-100 rounded-2xl">
                    <Chart
                        isLanding
                        predictionsData={pricePredictionData?.predictionData || null}
                        priceData={pricePredictionData?.priceData}
                        stockData={stockData}
                        headerAdornment={
                            metadata && <TrendsAiBacktestSummary side="top" align="end" metadata={metadata} />
                        }
                        useDateRange={false}
                    />
                </div>
            )}
        </div>
    );
};
