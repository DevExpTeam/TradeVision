import { TrendsAiMetadata } from '@optionswatch/common';
import { ReactComponent as DownTrendIcon } from '../../../../public/images/downtrend.svg';
import { ReactComponent as StarsIcon } from '../../../../public/images/stars.svg';
import { ReactComponent as UpTrendIcon } from '../../../../public/images/uptrend.svg';

import { InfoTooltip } from '@optionswatch/client/ui';
import { roundTo } from '@optionswatch/utils';
import { BacktestPeriod } from './BacktestPeriod';

export const TrendsAiBacktestSummary = ({
    metadata,
    justifyContent,
    side = 'bottom',
    align = 'start'
}: {
    metadata?: TrendsAiMetadata;
    justifyContent?: 'left' | 'right' | 'center';
    side?: 'top' | 'bottom' | 'left' | 'right';
    align?: 'start' | 'end' | 'center';
}) => {
    const [startDate, endDate] = [metadata?.recent_start_date, metadata?.recent_end_date];
    const [trendsAiReturns, buyAndHoldReturns] = [
        metadata?.recent_trends_ai_returns,
        metadata?.recent_buy_and_hold_returns
    ];
    if (!startDate || !endDate || !trendsAiReturns || !buyAndHoldReturns) return null;

    return (
        <div className="flex flex-row" style={{ justifyContent }}>
            <div className="flex flex-col gap-1">
                <div className="grid grid-cols-2">
                    <span className="text-sm font-medium flex gap-1">
                        <StarsIcon fontSize="small" />
                        Trends AI
                    </span>
                    <span
                        className="group text-sm font-medium text-palette-red-400 data-positive:text-palette-green-400"
                        data-positive={trendsAiReturns > 0 || undefined}
                    >
                        <UpTrendIcon className="not-group-data-positive:hidden ml-2.5 mr-1" />
                        <DownTrendIcon className="group-data-positive:hidden ml-2.5 mr-1" />
                        {`${roundTo(trendsAiReturns * 100, 2)}%`}
                    </span>
                </div>
                <div className="grid grid-cols-2">
                    <span className="text-sm font-medium">Buy & Hold</span>
                    <span
                        className="group text-sm font-medium text-palette-red-400 data-positive:text-palette-green-400"
                        data-positive={buyAndHoldReturns > 0 || undefined}
                    >
                        <UpTrendIcon className="not-group-data-positive:hidden ml-2.5 mr-1" />
                        <DownTrendIcon className="group-data-positive:hidden ml-2.5 mr-1" />
                        {`${roundTo(buyAndHoldReturns * 100, 2)}%`}
                    </span>
                </div>
            </div>
            <div className="pointer-events-auto">
                <InfoTooltip side={side} align={align} className="flex flex-col gap-1">
                    <BacktestPeriod startDate={startDate} endDate={endDate} />
                </InfoTooltip>
            </div>
        </div>
    );
};
