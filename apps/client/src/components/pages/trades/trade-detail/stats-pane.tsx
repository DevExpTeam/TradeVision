import { tradeDetailLastPricesAtom } from '@optionswatch/client/atom/trades';
import { Trade, TradeWithStats } from '@optionswatch/common';
import {
    accounting,
    brokerLacksTimeInformation,
    calculateCostBasis,
    calculateTradePNL,
    calculateVolume,
    isOptionTrade
} from '@optionswatch/utils';
import { useAtomValue } from 'jotai';
import { useMemo } from 'react';
import { ReactComponent as Logo } from '../../../../../public/logo-white.svg';
import { colorCurrency } from '../util';

function StatsRow({ title, value }: { title: string; value: string | number }) {
    return (
        <div
            className="text-sm"
            style={{
                display: 'flex',
                justifyContent: 'space-between'
            }}
        >
            <span className="text-gray-500">{title}</span>
            <span>{value}</span>
        </div>
    );
}

function ProfitLossWidget({ trade, pnl }: { trade: Trade; pnl: number }) {
    if (!trade) return;

    const percentagePNL = ((pnl / Math.abs(calculateCostBasis(trade.executions))) * 100).toFixed(2);

    const [formattedPNL, color] = pnl ? colorCurrency(pnl) : ['–', '#FFFFFFA0'];
    return (
        <div className="flex gap-4 group" data-direction={color}>
            <div className="w-[2px] bg-price-group" />

            <div
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                    padding: '6px 0px'
                }}
            >
                <div className="flex gap-2">
                    <span className="font-medium text-lg text-price-group">{formattedPNL && formattedPNL}</span>
                    <span className="font-medium relative top-1 text-price-group">
                        {percentagePNL && percentagePNL + '%'}
                    </span>
                </div>
                <span className="text-gray-500">P&L</span>
            </div>
        </div>
    );
}
export default function StatsPane({ trade }: { trade: TradeWithStats }) {
    const noTimeData = brokerLacksTimeInformation(trade.broker);

    const { data: lastPrices } = useAtomValue(tradeDetailLastPricesAtom);

    const pnl = useMemo(() => {
        const [realized, unrealized] = calculateTradePNL(trade, lastPrices);
        return realized + unrealized;
    }, [trade, lastPrices]);

    const costBasis = useMemo(() => calculateCostBasis(trade.executions), [trade]);

    return (
        <div className="v-flex bg-gray-900 rounded-md w-1/2 gap-2 p-4 relative">
            <span className="text-gray-500">Trade Statistics</span>
            <ProfitLossWidget trade={trade} pnl={pnl} />
            <div
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px'
                }}
            >
                <StatsRow title="Cost Basis" value={accounting(-costBasis)} />
                {!isOptionTrade(trade) && (
                    <StatsRow
                        title="Avg. Price"
                        value={`$ ${Math.abs(costBasis / calculateVolume(trade.executions)).toFixed(2)}`}
                    />
                )}
                <StatsRow title="Status" value={trade.isOpen && pnl ? 'Open' : pnl > 0 ? 'WIN' : 'LOSS'} />
                <StatsRow title="Volume" value={trade.volume} />
                <StatsRow title="Executions" value={trade.executions.length} />
                <StatsRow
                    title="Commissions"
                    value={`$ ${trade.executions.reduce((curr, row) => curr + row.commission, 0).toFixed(2)}`}
                />
                {/* <StatsRow
                    title="ROI"
                    value={`${(
                        (trade.pnl! /
                            trade.executions.reduce((curr, row) => (row.price < 0 ? curr + -row.price : curr), 0)) *
                        100
                    ).toFixed(2)}%`}
                /> */}
                <StatsRow
                    title="Entry Time"
                    value={noTimeData ? '–' : new Date(trade.executions[0].ts * 1000).toLocaleTimeString()}
                />
            </div>
            <Logo
                style={{
                    width: '130px',
                    height: '40px',
                    position: 'absolute',
                    top: '5px',
                    zIndex: 101,
                    right: '15px'
                }}
            />
        </div>
    );
}
