import 'moment-timezone';

import { negativeEventIcon } from '@optionswatch/client/components/common/icons/negative-event';
import { ReleasedEventIcon } from '@optionswatch/client/components/common/icons/released-event';
import { UnreleasedEventIcon } from '@optionswatch/client/components/common/icons/unreleased-event';
import { TWPopoverContent } from '@optionswatch/client/ui';
import { useAtomValue } from 'jotai';
import { stockChartApiAtom, stockChartSelectedEventAtom } from '../../../../../../atom/visualizer';

export default function EarningsPopup() {
    const selectedEvent = useAtomValue(stockChartSelectedEventAtom);

    const chart = useAtomValue(stockChartApiAtom);
    const chartHeight = chart ? chart.panes()[0].getHeight() : 0;
    if (!selectedEvent) return null;
    const { stockEvent, xCoord } = selectedEvent;
    const currencyText =
        stockEvent.metadata?.currency && stockEvent.metadata?.currency !== 'USD'
            ? `(${stockEvent.metadata.currency})`
            : '';

    return (
        <TWPopoverContent
            side="top"
            align="start"
            alignOffset={xCoord - 140}
            sideOffset={-chartHeight + 30}
            className="v-flex justify-between w-90 rounded-lg bg-palette-gray-700 pb-7 border-l-4 px-5 data-[type=positive]:border-[#06806B] data-[type=negative]:border-[#EB5757] data-[type=upcoming]:border-[#D500F9]"
            data-type={
                (stockEvent.metadata?.surprisePercent ?? 0) < 0
                    ? 'negative'
                    : stockEvent.earningsReleased
                    ? 'positive'
                    : 'upcoming'
            }
        >
            <div className="flex items-center gap-2 pb-4 -ml-1">
                {((stockEvent.metadata?.surprisePercent ?? 0) < 0 && negativeEventIcon) ||
                    (stockEvent.earningsReleased && <ReleasedEventIcon />) ||
                    (!stockEvent.earningsReleased && <UnreleasedEventIcon />)}
                <span className="font-medium">Earnings</span>
            </div>
            <div className="flex flex-col gap-1 text-sm">
                <div className="flex">
                    <span className="font-medium w-28">Date</span>
                    <span className="flex items-center gap-3">
                        {Intl.DateTimeFormat('en-US', {
                            month: 'short',
                            day: 'numeric',
                            weekday: 'short',
                            year: 'numeric'
                        }).format(new Date(stockEvent.dateString))}{' '}
                        {stockEvent.time?.split(':')[0]}:{stockEvent.time?.split(':')[1]} {stockEvent.timezone}
                        {/* {stockEvent.metadata.hour && stockEvent.metadata.hour === 'AfterMarket' && (
                            <TWTooltip>
                                <TWTooltipTrigger asChild>
                                    <Moon className="w-4 h-4 fill-branding-blue stroke-branding-blue" />
                                </TWTooltipTrigger>

                                <TWTooltipContent className="shadow-black/30 shadow-md">After Close</TWTooltipContent>
                            </TWTooltip>
                        )}
                        {stockEvent.metadata.hour && stockEvent.metadata.hour === 'BeforeMarket' && (
                            <TWTooltip>
                                <TWTooltipTrigger asChild>
                                    <Sun className="w-4 h-4 fill-warning-orange stroke-warning-orange" />
                                </TWTooltipTrigger>

                                <TWTooltipContent className="shadow-black/30 shadow-md">Before Open</TWTooltipContent>
                            </TWTooltip>
                        )}
                        {stockEvent.metadata.hour && stockEvent.metadata.hour === 'DuringTrading' && (
                            <TWTooltip>
                                <TWTooltipTrigger asChild>
                                    <Calendar className="w-4 h-4 stroke-branding-blue-light" />
                                </TWTooltipTrigger>

                                <TWTooltipContent className="shadow-black/30 shadow-md">
                                    During Trading
                                </TWTooltipContent>
                            </TWTooltip>
                        )} */}
                    </span>
                </div>
                <div className="flex font-medium">
                    <span className="font-medium w-28 mb-6">Period Ending</span>
                    <span>{stockEvent.metadata.name}</span>
                </div>

                <div className="flex">
                    <span className="font-medium w-28">Reported</span>
                    <span>
                        {stockEvent.metadata.epsActual ?? '-'} {currencyText}
                    </span>
                </div>
                <div className="flex">
                    <span className="font-medium w-28">Estimate</span>
                    <span>
                        {stockEvent.metadata.epsEstimate ?? '-'} {currencyText}
                    </span>
                </div>
                <div className="flex">
                    <span className="font-medium w-28">YoY Change</span>
                    <span>
                        {stockEvent.yoyChangePercentage !== null
                            ? `${stockEvent.yoyChange} (${stockEvent.yoyChangePercentage}%)`
                            : '-'}
                    </span>
                </div>
                {stockEvent.metadata.epsDifference !== undefined && (
                    <div
                        className="flex data-sentiment:font-semibold data-[sentiment=positive]:text-[#06806B] data-[sentiment=negative]:text-[#EB5757]"
                        data-sentiment={
                            (stockEvent.metadata.surprisePercent ?? 0) > 0
                                ? 'positive'
                                : (stockEvent.metadata.surprisePercent ?? 0) < 0
                                ? 'negative'
                                : undefined
                        }
                    >
                        <span className="w-28">Surprise</span>
                        {stockEvent.metadata.surprisePercent ? (
                            <span>
                                {stockEvent.metadata.epsDifference} (
                                {`${stockEvent.metadata.surprisePercent.toFixed(2)}%`})
                            </span>
                        ) : (
                            '-'
                        )}
                    </div>
                )}
            </div>
        </TWPopoverContent>
    );
}
