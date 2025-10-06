import { TWPopoverContent } from '@optionswatch/client/ui';
import { useAtomValue } from 'jotai';
import { stockChartApiAtom, stockChartSelectedDividendsEventAtom } from '../../../../../../atom/visualizer';
import { DividendsEventIcon } from '../../../../../common/icons/dividends-event';

export default function DividendsPopup() {
    const selectedEvent = useAtomValue(stockChartSelectedDividendsEventAtom);

    const chart = useAtomValue(stockChartApiAtom);
    const chartHeight = chart ? chart.panes()[0].getHeight() : 0;

    if (!selectedEvent) return null;

    return (
        <TWPopoverContent
            side="top"
            align="start"
            alignOffset={selectedEvent.xCoord - 140}
            sideOffset={-chartHeight + 30}
            className="v-flex justify-between w-80 rounded-lg bg-palette-gray-700 pb-7 border-l-4 border-branding-blue px-5"
        >
            <div className="flex items-center gap-2 pb-4 -ml-1">
                <DividendsEventIcon />
                <span className="font-medium">Dividends</span>
            </div>
            <div className="flex flex-col gap-1">
                <div className="flex text-sm">
                    <span className="font-medium w-32">Ex-date</span>
                    <span>
                        {Intl.DateTimeFormat('en-US', {
                            month: 'short',
                            day: 'numeric',
                            weekday: 'short',
                            year: 'numeric'
                        }).format(new Date(selectedEvent.stockEvent.ex_dividend_date))}
                    </span>
                </div>
                <div className="flex text-sm">
                    <span className="font-medium w-32">Amount</span>
                    <span>{Number(selectedEvent.stockEvent.dividend).toFixed(2)}</span>
                </div>
                <div className="flex text-sm">
                    <span className="font-medium w-32">Payment Date</span>
                    <span>
                        {Intl.DateTimeFormat('en-US', {
                            month: 'short',
                            day: 'numeric',
                            weekday: 'short',
                            year: 'numeric'
                        }).format(new Date(selectedEvent.stockEvent.payable_date))}
                    </span>
                </div>
            </div>
        </TWPopoverContent>
    );
}
