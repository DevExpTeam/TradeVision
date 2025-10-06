import { useAtomValue } from 'jotai';
import { tradesQAtom } from '@optionswatch/client/atom/trades';

import Dashboard from './dashboard';
import TopBar from './topbar';
import TradeDetail from './trade-detail';
import { Spinner, Toaster } from '@optionswatch/client/ui';

export default function Trades() {
    const { isLoading } = useAtomValue(tradesQAtom);

    return (
        <div className="v-flex gap-2 w-[calc(100%+32px+24px)] -ml-8 max-h-full h-full">
            {isLoading ? (
                <Spinner className="m-auto" />
            ) : (
                <>
                    <TopBar />
                    <Dashboard />
                    <Toaster />
                    <TradeDetail />
                </>
            )}
        </div>
    );
}
