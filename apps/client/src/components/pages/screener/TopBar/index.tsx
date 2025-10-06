import { useAtomValue } from 'jotai';
import { FC } from 'react';
import { InfiniteData, QueryObserverResult, RefetchOptions } from '@tanstack/query-core';

import { marketOpenAtom } from '@optionswatch/client/atom/global';
import { useIsMobilePhone } from '@optionswatch/client/hooks';
import { ScreenerRecord } from '@optionswatch/common';
import { ScreenerSettings } from './screener-settings/screener-settings';

import { MarketStatus } from '@optionswatch/client/components/common/market-status';
import { TableSelector } from '@optionswatch/client/components/common/table-selector';
import { TrendsLastUpdate } from '@optionswatch/client/components/common/trends-last-update';
import { WatchlistSelect } from './WatchlistSelect';
import { RefreshButton } from '@optionswatch/client/components/common/refresh-button';
import ReferralButton from '@optionswatch/client/components/common/referralButton/ReferralButton';
import { useSession } from '@optionswatch/client/context/SessionProvider';
import { useMediaQuery } from '@optionswatch/client/hooks/use-media-query';

interface IProps {
    toggleWatchlistModal: () => void;
    isLoading: boolean;
    refetch: (
        options?: RefetchOptions | undefined
    ) => Promise<QueryObserverResult<InfiniteData<{ data: ScreenerRecord[]; totalCount: number }, unknown>, Error>>;
}

export const TopBar: FC<IProps> = ({ toggleWatchlistModal, isLoading, refetch }) => {
    const marketOpen = useAtomValue(marketOpenAtom);
    const isMobilePhone = useMediaQuery('(max-width: 835px)');
    const widthEnough = useMediaQuery('(min-width: 1200px)');
    const { subActive } = useSession();

    return (
        <div className="flex items-center gap-4 p-4 pt-2 w-full max-lg:flex-col max-lg:items-start">
            {isMobilePhone ? (
                <>
                    <div className="flex items-center w-full gap-3">
                        <TableSelector table="Screener" />
                        <MarketStatus marketOpen={marketOpen} />
                        <RefreshButton isActive={isLoading} onClick={refetch} className="ml-auto" />
                    </div>
                    <div className="flex items-center w-full gap-3 overflow-x-auto">
                        <div className="flex items-center justify-start gap-1.5">
                            <WatchlistSelect toggleWatchlistModal={toggleWatchlistModal} />
                            <ScreenerSettings />
                        </div>
                    </div>
                </>
            ) : (
                <>
                    <div className="flex items-center gap-3 max-lg:p-2">
                        <TableSelector table="Screener" />
                        <MarketStatus marketOpen={marketOpen} useDivider={!!widthEnough && subActive} />
                    </div>
                    <TrendsLastUpdate />
                    <div className="flex items-center justify-end flex-1 gap-1 min-w-[270px]">
                        <ReferralButton />
                        <RefreshButton isActive={isLoading} onClick={refetch} className="mx-2" />
                        <WatchlistSelect toggleWatchlistModal={toggleWatchlistModal} />
                        <div className="w-[1px] h-6 bg-[#292B32]" />
                        <ScreenerSettings />
                    </div>
                </>
            )}
        </div>
    );
};
