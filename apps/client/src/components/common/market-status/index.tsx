import React, { FC, useMemo, useState } from 'react';
import moment from 'moment';

import { NYSEMarket } from '@optionswatch/utils';
import { useCountdownTimer } from '@optionswatch/client/hooks';
import { cn } from '@optionswatch/client/utils/cn';

import { TWTooltip, TWTooltipContent, TWTooltipTrigger } from '@optionswatch/client/ui';
import { Status } from './Status';
import { useMediaQuery } from '@optionswatch/client/hooks/use-media-query';

interface IProps {
    marketOpen: boolean;
    showTooltip?: boolean;
    useDivider?: boolean;
}

const market = new NYSEMarket();

export const MarketStatus: FC<IProps> = ({ marketOpen, showTooltip, useDivider }) => {
    const isMobile = useMediaQuery('(max-width: 835px)');
    const [endDate, setEndDate] = useState(moment().add(market.timeTillOpen('seconds'), 'seconds'));

    const countdownTime = useCountdownTimer(endDate, setEndDate);

    const statusText = useMemo(
        () =>
            marketOpen
                ? 'In session'
                : countdownTime
                ? `${countdownTime.days !== '00' ? `${parseInt(countdownTime.days)}D ` : ''}${countdownTime.hours}:${
                      countdownTime.minutes
                  }:${countdownTime.seconds} until open`
                : '',
        [countdownTime, marketOpen]
    );

    return showTooltip && !isMobile ? (
        <TWTooltip>
            <TWTooltipTrigger>
                <div className="flex items-center transition-all duration-150 ease-in max-mobile:justify-between">
                    <Status open={marketOpen} />
                </div>
            </TWTooltipTrigger>
            <TWTooltipContent>
                <p className={cn('title text-xs/4 ', marketOpen ? 'text-gray-500' : '!text-palette-orange-500')}>
                    {statusText}
                </p>
            </TWTooltipContent>
        </TWTooltip>
    ) : (
        <div className="flex items-center transition-all duration-150 ease-in max-mobile:justify-between">
            <Status open={marketOpen} useDivider={useDivider} statusText={statusText} />
        </div>
    );
};
