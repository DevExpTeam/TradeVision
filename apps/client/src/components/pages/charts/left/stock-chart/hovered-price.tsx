import { realtimePriceAtom } from '@optionswatch/client/atom/visualizer';
import { stockChartTimeHoveredAtom } from '@optionswatch/client/atom/visualizer/stocks/chart';
import { volumeSeriesAtom } from '@optionswatch/client/atom/visualizer/stocks/effect/series';
import { convertEpochToDateString } from '@optionswatch/utils';
import { useAtomValue } from 'jotai';
import { HistogramData, UTCTimestamp } from 'lightweight-charts';
import { useEffect, useRef, useState } from 'react';

// Format volume with appropriate suffix (K, M, B)
const formatVolume = (volume: number): string => {
    if (volume >= 1e9) {
        return (volume / 1e9).toFixed(1) + 'B';
    }
    if (volume >= 1e6) {
        return (volume / 1e6).toFixed(1) + 'M';
    }
    if (volume >= 1e3) {
        return (volume / 1e3).toFixed(1) + 'K';
    }
    return volume.toString();
};

function LiveNumberFormat({
    value,
    animate,
    className
}: {
    value: number | undefined;
    animate: boolean;
    className: string;
}) {
    const prevPrice = useRef<number | undefined>(value);
    const [priceMove, setPriceMove] = useState<{
        part1?: string;
        part2?: string;
        part1Color?: 'up' | 'down';
        part2Color?: 'up' | 'down';
    }>({});

    useEffect(() => {
        const fixedPrice = value?.toFixed(2);
        const prevFixedPrice = prevPrice.current?.toFixed(2);
        if (fixedPrice === undefined || value === undefined || fixedPrice === prevFixedPrice) return;

        if (prevPrice.current !== undefined) {
            const color = value > prevPrice.current ? 'up' : 'down';
            if (!animate) {
                setPriceMove({
                    part1: fixedPrice,
                    part2: '',
                    part1Color: color,
                    part2Color: color
                });
                return;
            }

            let diff = Math.abs(value - prevPrice.current).toFixed(2);
            // strip leading zeros and decimal
            diff = diff.replace(/^0+|\.|0+$/g, '');
            // strip leading zeros after decimal
            diff = diff.replace(/^0+/, '');

            const part1 = fixedPrice.slice(0, -diff.length);
            const part2 = fixedPrice.slice(-diff.length);

            setPriceMove({
                part1,
                part2,
                part1Color: color,
                part2Color: color
            });

            setTimeout(() => {
                setPriceMove((prev) => ({ ...prev, part1Color: undefined }));
            }, 500);
        }

        prevPrice.current = value;
    }, [value, animate]);

    useEffect(() => {
        prevPrice.current = undefined;
    }, [animate]);

    return (
        <span className={className}>
            <span
                data-direction={priceMove.part1Color}
                className="transition-colors duration-50 text-palette-white/90 data-[direction=up]:text-palette-green-400 data-[direction=down]:text-palette-red-400"
            >
                {priceMove.part1}
            </span>
            <span
                data-direction={priceMove.part2Color}
                className="transition-colors duration-50 data-[direction=up]:text-palette-green-400 data-[direction=down]:text-palette-red-400"
            >
                {priceMove.part2}
            </span>
        </span>
    );
}

function HoveredPrice() {
    const stockChartHovered = useAtomValue(stockChartTimeHoveredAtom);
    const volumeSeries = useAtomValue(volumeSeriesAtom);
    const latestVolumeBar = volumeSeries?.data().at(-1) as HistogramData<UTCTimestamp>;
    const latestVolume = latestVolumeBar?.value;
    const lastPrice = useAtomValue(realtimePriceAtom);

    const {
        date,
        selectedDateStockPrice,
        // selectedDateDirectionColor,
        selectedDateStockVolume
        // selectedDateStockVolumeColor
        // isEarningsEvent,
        // isFutureEvent
    } = stockChartHovered;
    const finalVolume = selectedDateStockVolume ?? latestVolume;

    // const finalDateColor = isEarningsEvent
    //     ? isFutureEvent
    //         ? theme.palette.colors.purple
    //         : theme.palette.success.main
    //     : theme.palette.common.white;
    // const finalDateWeight = isEarningsEvent ? 600 : 400;
    //

    return (
        <div className="flex items-baseline mb-1 mt-[10px] group tabular-nums duration-200">
            <LiveNumberFormat
                value={stockChartHovered.selectedDateStockPrice ? stockChartHovered.selectedDateStockPrice : lastPrice}
                animate={stockChartHovered.selectedDateStockPrice === undefined}
                className="font-semibold text-xl"
            />

            <span className="ml-2 text-palette-gray-500">
                {' '}
                {date ?? convertEpochToDateString({ slashOrDash: 'dash' })}
            </span>

            {finalVolume && (
                <>
                    <span className="ml-3 text-palette-gray-500">
                        Vol:{' '}
                        <span
                            className="text-white/90 transition-colors duration-50 data-[direction=up]:text-palette-green-400 data-[direction=down]:text-palette-red-400"
                            data-direction={
                                stockChartHovered.isUp === true
                                    ? 'up'
                                    : stockChartHovered.isUp === false
                                    ? 'down'
                                    : undefined
                            }
                        >
                            {formatVolume(finalVolume)}
                        </span>
                    </span>
                </>
            )}
        </div>
    );
}

export default HoveredPrice;
