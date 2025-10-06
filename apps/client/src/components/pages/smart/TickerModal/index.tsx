import { FC, useMemo } from 'react';
import {
    EXPIRATION_QUERY,
    STRATEGY_QUERY,
    TICKER_QUERY,
    TRADES_QUERY,
    UnusualTradeCol,
    UnusualTradeRecord
} from '@optionswatch/common';
import { ProgressBox } from '../ProgressBox';
import { getInfoFromTrade, getSentiment, premiumFormatter } from '../config';

import { ClientRoutes, OptionStrategy } from '@optionswatch/common';
import { convertDashToSlashDate, formatPercentageValue } from '@optionswatch/utils';
import moment from 'moment';
import Link from 'next/link';
import { TWButton, TWModal, TWModalContent } from '@optionswatch/client/ui';
import { Info, MoveUp, TrendingUp } from 'lucide-react';
import { cn } from '@optionswatch/client/utils/cn';

interface IProps {
    row: UnusualTradeRecord;
    onClose: () => void;
}

const convertPop = (pop: number) => {
    return Math.min(Math.ceil(pop * 100), 100);
};

const getStrategy = (row: UnusualTradeRecord) => {
    if (row[UnusualTradeCol.IS_BUY]) {
        return row[UnusualTradeCol.IS_PUT] ? OptionStrategy.LONG_PUT : OptionStrategy.LONG_CALL;
    }
    return row[UnusualTradeCol.IS_PUT] ? OptionStrategy.SHORT_PUT : OptionStrategy.SHORT_CALL;
};

export const TickerModal: FC<IProps> = ({ row, onClose }) => {
    const { action, callOrPut } = useMemo(() => getInfoFromTrade(row.trade), [row]);

    return (
        <TWModal open onOpenChange={onClose}>
            <TWModalContent className="w-auto p-0" useMobileFullscreen>
                <div className="v-flex p-6 pt-0 gap-[9px] w-[550px] max-h-[calc(100vw_-_24px)] overflow-y-auto overflow-x-hidden rounded-xl bg-gray-800 relative max-mobile:w-full">
                    <div className="flex w-[calc(100%_-_32px)] justify-between items-start bg-gray-800 pt-6 mb-2 z-5">
                        <div className="v-flex flex-1 overflow-hidden">
                            <div className="flex items-center gap-2">
                                <p
                                    className="text-xl font-semibold whitespace-nowrap text-ellipsis overflow-visible"
                                    title={row.ticker}
                                >
                                    {row.ticker}
                                </p>
                                <p className="text-xs text-gray-500">
                                    {moment(row.ts * 1000)
                                        .tz('America/New_York')
                                        .format('M/D/YYYY h:mm A')}
                                </p>
                            </div>
                            <p className="text-sm text-gray-500">{row.name}</p>
                        </div>
                        <div className="flex items-center gap-2 justify-end mx-4 max-mobile:m-0 max-mobile:v-flex max-mobile:items-start">
                            <div className="flex gap-1 items-center py-2 px-3 bg-[#22252C] rounded-[100px]">
                                <TrendingUp
                                    size={16}
                                    className={cn(
                                        getSentiment(row.sentiment) === 'bearish'
                                            ? 'stroke-negative rotate-180'
                                            : 'stroke-positive'
                                    )}
                                />
                                <p className="text-sm/4 font-medium capitalize">{getSentiment(row.sentiment)}</p>
                            </div>
                            <div className="flex gap-1 items-center py-2 px-3 bg-[#22252C] rounded-[100px]">
                                <p className="text-sm/4 font-medium">{`${action} ${row.strike}${callOrPut.at(
                                    0
                                )} ${convertDashToSlashDate(row.expiration)}`}</p>
                            </div>
                        </div>
                    </div>
                    <div className="v-flex py-3 gap-2 rounded-xl bg-[#22252C] h-full">
                        <div className="grid py-3 px-4 grid-cols-3 grid-rows-[auto] gap-x-5 gap-y-2 max-mobile:grid-cols-2">
                            <div className="v-flex gap-0.5">
                                <div className="flex gap-1 items-center pb-1">
                                    <p className="text-xl font-semibold mr-2">{formatPercentageValue(row.pop)}</p>
                                    {/* TW: MIGRATE */}
                                    <ProgressBox size={convertPop(row.pop)} color="#1EB668" />
                                </div>
                                <p className="text-sm text-gray-500 whitespace-nowrap">Chance of profit</p>
                            </div>
                            <div className="v-flex gap-0.5">
                                <div className="pb-1">
                                    <p className="text-xl font-semibold">{`$ ${(row.premium / row.size).toFixed(
                                        2
                                    )}`}</p>
                                </div>
                                <p className="text-sm text-gray-500 whitespace-nowrap">
                                    {row.is_buy ? 'Paid' : 'Received'} per contract
                                </p>
                            </div>
                            <div className="v-flex gap-0.5">
                                <p className="text-xl font-semibold pb-1">{`$ ${premiumFormatter.format(
                                    row.premium
                                )}`}</p>
                                <p className="text-sm text-gray-500 whitespace-nowrap">Total Premium</p>
                            </div>
                        </div>
                        <p className="text-xs text-gray-500 py-2 pb-0 px-4 flex items-center gap-2  border-t border-t-[#292B32]">
                            <Info size={16} className="stroke-gray-500" />
                            {`For “chance of profit” we are only fetching data from the ${moment(row.ts * 1000)
                                .tz('America/New_York')
                                .format('D MMM YYYY')}.`}
                        </p>
                    </div>
                    <Link
                        href={{
                            pathname: ClientRoutes.VISUALIZER,
                            query: {
                                [TICKER_QUERY]: row[UnusualTradeCol.TICKER],
                                [EXPIRATION_QUERY]: row[UnusualTradeCol.EXPIRATION],
                                [STRATEGY_QUERY]: getStrategy(row),
                                [TRADES_QUERY]: `${row[UnusualTradeCol.STRIKE]}${
                                    row[UnusualTradeCol.IS_PUT] ? 'P' : 'C'
                                }${row[UnusualTradeCol.IS_BUY] ? 'B' : 'S'}1`
                            }
                        }}
                        target="_blank"
                    >
                        <TWButton variant="primary" className="bg-gray-900 w-full mt-4 py-2.5 px-4">
                            <p className="text-sm font-medium">Open in visualizer</p>
                            <MoveUp size={16} className="rotate-45 stroke-gray-500" />
                        </TWButton>
                    </Link>
                </div>
            </TWModalContent>
        </TWModal>
    );
};
