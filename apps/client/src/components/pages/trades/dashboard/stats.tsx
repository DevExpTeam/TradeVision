import { useAtomValue } from 'jotai';
import {
    costBasisQAtom,
    cumulativeTradeDataAtom,
    openTradesQAtom,
    tradeDetailLastPricesAtom,
    tradeStatisticsQAtom
} from '@optionswatch/client/atom/trades';
import { calculateCostBasis, calculateTradePNL } from '@optionswatch/utils';
import { useMemo } from 'react';
import { TRADE_JOURNAL_DOWN_COLOR, TRADE_JOURNAL_UP_COLOR, colorCurrency } from '../util';
import { InfoTooltip } from '@optionswatch/client/ui';

function IconSquare({ color, letter }: { color: string; letter: string }) {
    return (
        <div
            style={{
                display: 'flex',
                alignItems: 'center',
                margin: '0 4px',
                height: '42px',
                width: '42px',
                justifyContent: 'center',
                backgroundColor: color + '20',

                borderRadius: '5px'
            }}
        >
            <span className="font-medium text-lg">{letter}</span>
        </div>
    );
}

function RatioBar({ value, isLose }: { value: number; isLose?: boolean }) {
    if (value == 0) return null;
    const color = isLose ? TRADE_JOURNAL_DOWN_COLOR : TRADE_JOURNAL_UP_COLOR;
    const formattedValue = value.toFixed(0) + '%';
    return (
        <div
            style={{
                display: 'flex',
                justifyContent: isLose ? 'end' : 'start',
                alignItems: 'center',
                backgroundColor: color + '20',
                width: formattedValue,
                height: '50px',
                borderRadius: '8px',
                color: color,
                gap: '4px'
            }}
        >
            {!isLose && <IconSquare color={color} letter={'W'} />}
            <span className="font-medium text-lg">{value.toFixed(0) + '%'}</span>
            {isLose && <IconSquare color={color} letter={'L'} />}
        </div>
    );
}

function StatRow({
    label,
    value,
    color,
    percentage
}: {
    label: string;
    value?: string | number | null;
    color?: string | undefined;
    percentage?: string;
}) {
    return (
        <div
            style={{
                display: 'flex',
                justifyContent: 'space-between',
                margin: '0 4px'
            }}
        >
            <span className="text-gray-500">{label}</span>
            <div
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px'
                }}
            >
                <div
                    className="group"
                    data-direction={color}
                    style={{
                        display: 'flex',
                        // flexDirection: 'column',
                        alignItems: 'center',
                        gap: '6px'
                    }}
                >
                    <span className="text-price-group">{value ?? '-'}</span>

                    {percentage && (
                        <InfoTooltip align="end" side="bottom" className="flex gap-1 p-2 text-xs items-end">
                            <span className="text-gray-400">{percentage.split('=')[0]} =</span>
                            <span className="text-price-group">{percentage.split('=')[1]}</span>
                        </InfoTooltip>
                    )}

                    {/* {percentage && (
                        <span style={{ display: 'flex', gap: '4px' }}>
                            <Typography color={theme.palette.text.secondary} fontSize={13}>
                                {percentage.split('=')[0]} =
                            </Typography>
                            <Typography color={color ?? undefined} fontSize={13}>
                                {percentage.split('=')[1]}
                            </Typography>
                        </span>
                    )} */}
                </div>
            </div>
        </div>
    );
}

function getPercentageString(v1: number | null | undefined, v2: number | null | undefined) {
    if (!v1 || !v2) return undefined;
    return `${v1.toFixed(2)} / ${v2.toFixed(2)} = ${((v1 / v2) * 100).toFixed(2)}%`;
}

export default function StatsTable() {
    const { data } = useAtomValue(tradeStatisticsQAtom);
    const cumulativePNL = useAtomValue(cumulativeTradeDataAtom);
    const { data: openTrades } = useAtomValue(openTradesQAtom);
    const realizedCostBasis = useAtomValue(costBasisQAtom);
    const { data: lastPrices } = useAtomValue(tradeDetailLastPricesAtom);

    const unrealized = useMemo(() => {
        if (!openTrades) return null;

        const unrealizedPNL = openTrades.reduce((curr, row) => calculateTradePNL(row, lastPrices)[1] + curr, 0);
        const costBasis = openTrades.reduce((curr, trade) => curr + calculateCostBasis(trade.executions), 0);
        const [formatted, color] = colorCurrency(unrealizedPNL ?? 0);

        return {
            value: unrealizedPNL,
            costBasis,
            percentage: getPercentageString(unrealizedPNL, costBasis),
            formatted,
            color
        };
    }, [lastPrices, openTrades]);

    const realized = useMemo(() => {
        const realizedPNL = cumulativePNL.at(-1)?.value ?? 0;
        const [formatted, color] = colorCurrency(realizedPNL ?? 0);

        return {
            value: realizedPNL,
            percentage: getPercentageString(realizedPNL, realizedCostBasis),
            formatted,
            color
        };
    }, [cumulativePNL, realizedCostBasis]);

    const total = useMemo(() => {
        if (!unrealized || !realized || !realizedCostBasis) return null;

        const [formatted, color] = colorCurrency(unrealized.value + realized.value);
        const percentage = getPercentageString(
            unrealized.value + realized.value,
            unrealized.costBasis + realizedCostBasis
        );

        return {
            formatted,
            color,
            percentage
        };
    }, [unrealized, realized]);

    const formattedStats = useMemo(() => {
        if (!data) return null;
        const [avgGainLoss, avgGainLossColor] = colorCurrency(data?.avgTradeProfit ?? 0);

        return {
            largestWin: colorCurrency(data.largestWinner)[0],
            largestLoss: colorCurrency(data.largestLoser)[0],
            avgGainLoss,
            avgGainLossColor
        };
    }, [data]);

    return (
        <div className="v-flex bg-gray-900 rounded-md h-full w-1/2">
            <div className="mt-5 flex items-center mb-2.5 ml-5 gap-2">
                <span className="text-gray-500">Statistics</span>
                <InfoTooltip side="bottom">Trade statistics for the selected asset type.</InfoTooltip>
            </div>

            <div className="v-flex p-4 pt-0 gap-3.5 h-full overflow-auto">
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'row',
                        width: '100%',
                        // padding: '16px',
                        gap: '8px'
                    }}
                >
                    {data && (
                        <>
                            <RatioBar value={data?.winPct} />
                            <RatioBar value={data?.losePct} isLose />
                        </>
                    )}
                </div>

                <div className="v-flex gap-1 h-full overflow-auto">
                    <StatRow label="Number of Winners" value={data?.numWinners} />
                    <StatRow label="Number of Losers" value={data?.numLosers} />
                    <StatRow label="Largest Win" value={formattedStats?.largestWin} />
                    <StatRow label="Largest Loss" value={formattedStats?.largestLoss} />
                    <StatRow
                        label="Average Gain/Loss"
                        value={formattedStats?.avgGainLoss}
                        color={formattedStats?.avgGainLossColor}
                    />
                    <div
                        style={{
                            flexGrow: '1',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'flex-end',
                            gap: '8px'
                        }}
                    >
                        <StatRow
                            label="Realized P&L"
                            value={realized?.formatted}
                            percentage={realized?.percentage}
                            color={realized?.color}
                        />
                        <StatRow
                            label="Unrealized P&L"
                            value={unrealized?.formatted}
                            percentage={unrealized?.percentage}
                            color={unrealized?.color}
                        />
                        <StatRow
                            label="Total P&L"
                            value={total?.formatted}
                            percentage={total?.percentage}
                            color={total?.color}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
