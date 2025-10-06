import { formatDateToHumanReadable } from '@optionswatch/utils';

export const BacktestPeriod = ({ startDate, endDate }) => {
    return (
        <>
            <span className="font-medium text-sm">Backtest Period</span>
            <span className="font-medium text-sm">Start Date: {formatDateToHumanReadable(startDate)}</span>
            <span className="font-medium text-sm">End Date: {formatDateToHumanReadable(endDate)}</span>
        </>
    );
};
