import { createColumnHelper } from '@tanstack/react-table';

import { EventCol, EconomicsRecord } from '@optionswatch/common';
import ReactCountryFlag from 'react-country-flag';

import moment from 'moment';
import { ReactElement } from 'react';
import { ReactComponent as StarIcon } from '../../../../public/images/star.svg';
import { TWTooltip, TWTooltipContent, TWTooltipTrigger } from '@optionswatch/client/ui';

const columnHelper = createColumnHelper<Partial<EconomicsRecord & { change: string }>>();

const impactComponentMapper: { [key in EconomicsRecord['impact']]: ReactElement } = {
    low: <StarIcon />,
    medium: (
        <div>
            <StarIcon />
            <StarIcon />
        </div>
    ),
    high: (
        <div>
            <StarIcon />
            <StarIcon />
            <StarIcon />
        </div>
    )
};
export const columns = [
    columnHelper.accessor(EventCol.DATE, {
        header: 'Date',
        cell: ({ getValue, row }) => {
            const eventWithoutTime = row.original.date === row.original.datetime;
            return eventWithoutTime ? null : moment(getValue()).format('HH:mm');
        },
        enableColumnFilter: true,
        enableGlobalFilter: true
    }),
    columnHelper.accessor(EventCol.COUNTRY, {
        header: 'Country',
        cell: ({ getValue }) => {
            const countryCode = getValue();
            return countryCode ? (
                countryCode === 'WW' ? (
                    'Worldwide'
                ) : (
                    <div className="flex items-center gap-1">
                        <ReactCountryFlag countryCode={countryCode} svg /> {countryCode}
                    </div>
                )
            ) : (
                '-'
            );
        },
        enableColumnFilter: true,
        enableGlobalFilter: false,
        enableSorting: false
    }),
    columnHelper.accessor(EventCol.EVENT, {
        header: 'Event',
        cell: ({ getValue }) => getValue(),
        enableColumnFilter: true,
        enableGlobalFilter: false
    }),
    columnHelper.accessor(EventCol.IMPACT, {
        header: 'Impact',
        cell: ({ getValue }) => {
            const value = getValue();
            return (
                value && (
                    <TWTooltip>
                        <TWTooltipTrigger>{impactComponentMapper[value]}</TWTooltipTrigger>
                        <TWTooltipContent>
                            <p className="text-xs font-semibold">{value}</p>
                        </TWTooltipContent>
                    </TWTooltip>
                )
            );
        },
        enableColumnFilter: true,
        enableGlobalFilter: false
    }),
    columnHelper.accessor(EventCol.ACTUAL, {
        header: 'Actual',
        cell: ({ getValue, row }) => {
            const value = getValue();
            const unit = row.original.unit;

            return value ? `${value} ${unit || ''}` : '-';
        },
        enableColumnFilter: false,
        enableGlobalFilter: false
    }),
    columnHelper.accessor(EventCol.PREV, {
        header: 'Previous',
        cell: ({ getValue, row }) => {
            const value = getValue();
            const unit = row.original.unit;
            return value ? `${value} ${unit || ''}` : '-';
        },
        enableColumnFilter: false,
        enableGlobalFilter: false
    }),

    columnHelper.accessor(EventCol.ESTIMATE, {
        header: 'Estimate',
        cell: ({ getValue, row }) => {
            const value = getValue();
            const unit = row.original.unit;

            return value ? `${value} ${unit || ''}` : '-';
        },
        enableColumnFilter: false,
        enableGlobalFilter: false
    }),

    columnHelper.accessor(EventCol.CHANGE, {
        header: 'Change',
        cell: ({ row }) => {
            const { prev, actual, estimate, unit } = row.original;

            const value = (actual || estimate) && prev && Number(actual || estimate) - Number(prev);

            return value ? `${value.toFixed(2)} ${unit || ''}` : '-';
        },
        enableColumnFilter: false,
        enableGlobalFilter: false
    })
];
