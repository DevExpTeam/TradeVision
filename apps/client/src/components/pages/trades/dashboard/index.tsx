import { useEffect } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';

import {
    assetFilterAtom,
    numberOfTradesQAtom,
    openTradesFilterAtom,
    openTradesQAtom
} from '@optionswatch/client/atom/trades';

import DailyProfitBarChart from './bar';
import LineChart from './chart';
import StatsTable from './stats';
import DashboardTable from './table';
import { EmptyScreen } from './empty-screen';
import { Spinner } from '@optionswatch/client/ui';

export default function Dashboard() {
    const { data: numTrades, isSuccess, isLoading: numOfTradesLoading } = useAtomValue(numberOfTradesQAtom);
    const { data: openTrades, isLoading: openTradesLoading } = useAtomValue(openTradesQAtom);
    const setAssetFilter = useSetAtom(assetFilterAtom);
    const setIsOpen = useSetAtom(openTradesFilterAtom);

    // default to options if there are no stocks
    useEffect(() => {
        if (!numTrades) return;
        if (numTrades.options == 0 && numTrades.stocks > 0) setAssetFilter('stocks');
        if (numTrades.stocks == 0 && numTrades.options > 0) setAssetFilter('options');
    }, [numTrades]);

    // default to open if there are no closed trades
    useEffect(() => {
        if (!openTrades || !numTrades) return;
        if (openTrades.length == numTrades.options + numTrades.stocks) {
            setIsOpen(true);
        }
    }, [openTrades, numTrades]);

    return (
        <div className="v-flex items-center justify-center px-4 gap-1 max-h-[calc(100%-36px)] h-[calc(100%-36px)] max-lg:max-h-[calc(100%-88px)] max-lg:h-[calc(100%-88px)]">
            {numOfTradesLoading || openTradesLoading ? (
                <Spinner />
            ) : (isSuccess && !numTrades) || (numTrades && numTrades!.options == 0 && numTrades!.stocks == 0) ? (
                <EmptyScreen />
            ) : (
                <>
                    <div className="flex gap-1 w-full h-[calc(50%-4px)]">
                        <LineChart />
                        <StatsTable />
                    </div>
                    <div className="flex gap-1 w-full h-[calc(50%-4px)]">
                        <DailyProfitBarChart />
                        <div className="flex flex-col bg-gray-900 rounded-md w-1/2 max-h-full h-full overflow-hidden">
                            <DashboardTable />
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
