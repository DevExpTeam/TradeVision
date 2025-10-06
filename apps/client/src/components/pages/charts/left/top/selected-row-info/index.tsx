import {
    chartRightMarginAtom,
    indicatorSwitchAtom,
    screenerRowAtom,
    trendsPredictionSummaryQAtom
} from '@optionswatch/client/atom/visualizer';
import { TrendsVersionSelect } from '@optionswatch/client/components/common/trends-version-select';
import ScreenerRowDetail from '@optionswatch/client/components/pages/charts/left/top/selected-row-info/screener-row-detail';
import { useAtomValue } from 'jotai';

import DrawingSelect from '../../stock-chart/drawing-new';
import HoveredPrice from '../../stock-chart/hovered-price';

import { trendsAiVersionAtom } from '@optionswatch/client/atom/screener';
import { STOCK_CHART_TOP_BAR_HEIGHT, TrendsAiVersion } from '@optionswatch/common';

import { TrendsAiBacktestSummary } from '@optionswatch/client/components/common/trends-backtest-summary';
import { getNowEpoch } from '@optionswatch/utils';
import { TailwindColorRecord, tailwindColorsAtom } from '../../../../../../atom/global/theme';
import { cn } from '../../../../../../utils/cn';
import { TWSearchMenu } from './ticker-search';

const mapTrendsAiPredictionToText = (prediction: number | undefined, twColors: TailwindColorRecord) => {
    if (prediction === undefined) {
        return null;
    }
    if (prediction == 2) {
        return <span style={{ color: twColors['--color-palette-green-400'], fontWeight: 600 }}>BULLISH</span>;
    }
    if (prediction == -2) {
        return <span style={{ color: twColors['--color-palette-red-400'], fontWeight: 600 }}>BEARISH</span>;
    }
    return <span style={{ color: twColors['--color-palette-gray-500'], fontWeight: 600 }}>NEUTRAL</span>;
};

function SelectedRowInfo() {
    const trendAiSwitchedOn = useAtomValue(indicatorSwitchAtom).trend;

    const selectedScreenerRow = useAtomValue(screenerRowAtom);
    const trendsAiVersion = useAtomValue(trendsAiVersionAtom);
    const displayTrendsSummary = trendsAiVersion !== TrendsAiVersion.V3;
    const trendsAiPredictionSummary = useAtomValue(trendsPredictionSummaryQAtom).data;
    const twColors = useAtomValue(tailwindColorsAtom);
    const lastTrendsAiPrediction = mapTrendsAiPredictionToText(trendsAiPredictionSummary?.last_prediction, twColors);
    const trendsLastUpdateEpoch = trendsAiPredictionSummary?.last_prediction_ts;
    const rightMargin = useAtomValue(chartRightMarginAtom);

    const hoursAgo = trendsLastUpdateEpoch ? Math.floor((getNowEpoch() - trendsLastUpdateEpoch) / 3600) : undefined;
    const metadata = trendsAiPredictionSummary?.metadata;

    if (!selectedScreenerRow) {
        return (
            <div className="flex w-full relative bg-palette-black z-10" style={{ height: STOCK_CHART_TOP_BAR_HEIGHT }}>
                <div className=" bg-palette-gray-800 px-2 flex items-center h-full rounded-sm w-full">
                    <span className="animate-pulse rounded-md w-[300px] h-3 bg-palette-gray-600/70" />
                </div>
            </div>
        );
    }

    return (
        <>
            <div
                className={cn(
                    'flex bg-palette-gray-800 p-1 pr-4 items-center h-full rounded-md w-full border border-palette-gray-700'
                )}
                style={{
                    height: STOCK_CHART_TOP_BAR_HEIGHT
                }}
            >
                <TWSearchMenu />
                <DrawingSelect />
                <TrendsVersionSelect />
            </div>
            <div
                className={cn(
                    'w-[calc(100%-24px)] absolute left-3 z-10 pointer-events-none',
                    `top-[${STOCK_CHART_TOP_BAR_HEIGHT}px]`
                )}
            >
                <div className="flex justify-between">
                    <div className="v-flex mt-3">
                        <ScreenerRowDetail screenerRow={selectedScreenerRow} />
                        <HoveredPrice />
                    </div>
                    {trendAiSwitchedOn && displayTrendsSummary && rightMargin && lastTrendsAiPrediction && (
                        <div className="flex flex-col" style={{ marginRight: `${rightMargin}px` }}>
                            <span className="text-sm font-medium pb-2">
                                TrendsAI: {lastTrendsAiPrediction}
                                <span className="text-palette-gray-500 font-normal">({`${hoursAgo} hr(s) ago`})</span>
                            </span>
                            <TrendsAiBacktestSummary metadata={metadata} justifyContent="right" />
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

export default SelectedRowInfo;
