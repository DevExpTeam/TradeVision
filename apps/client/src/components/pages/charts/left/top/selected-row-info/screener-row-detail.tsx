import { makeRedGreenCell } from '@optionswatch/client/components/pages/home/util';
import { ScreenerRecord } from '@optionswatch/common';
import _ from 'lodash';

function ScreenerRowDetail(props: { screenerRow: ScreenerRecord }) {
    const { screenerRow } = props;
    const { daysFromNextEarningsDate, ivPercentile, percentChange } = screenerRow;
    const percentChangeColored = makeRedGreenCell({
        content: percentChange,
        showRedBelowLimit: true,
        limit: 0,
        showPercent: true
    });
    const data = [
        { label: 'Change', value: percentChangeColored },
        { label: 'IV Perct.', value: `${ivPercentile}%` },
        {
            label: 'Earn.',
            value: (daysFromNextEarningsDate ?? 0) > 0 ? `${daysFromNextEarningsDate}D` : undefined
        }
    ];

    return (
        <div className="flex">
            {data
                .filter(({ value }) => !_.isNil(value))
                .map(({ label, value }) => (
                    <span key={label} className="flex pr-4 text-xs">
                        <span className="text-gray-500"> {label}:&nbsp;</span>
                        <span>{value}</span>
                    </span>
                ))}
        </div>
    );
}

export default ScreenerRowDetail;
