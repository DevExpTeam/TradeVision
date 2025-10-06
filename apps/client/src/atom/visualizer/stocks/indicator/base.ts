import { Atom, Getter, atom } from 'jotai';
import { withAtomEffect } from 'jotai-effect';
import { RESET, atomWithReset } from 'jotai/utils';
import { CandlestickData, IChartApi, ISeriesApi, UTCTimestamp } from 'lightweight-charts';
import { stockChartApiAtom } from '../../shared';
import { stockBarDataWSQAtom } from '../data';
import { priceSeriesAtom } from '../effect/series';

type ToggleCleanup<Data> = { toggleOff: () => void; nextWhileOn?: (data: Data) => void } | undefined;

interface IndicatorOptions<Data> {
    /**
     *  Used to compute the next indicator value from the latest candlestick.
     */
    next?: (bar: CandlestickData<UTCTimestamp>) => Data;
    /**
     *  Used to compute a momentary indicator value from the latest candlestick.
     */
    moment?: (bar: CandlestickData<UTCTimestamp>) => Data;
    /**
     *  Computes all indicator data based on all of the candle data.
     *  `next` and `compute` are mutually exclusive; you should not use both.
     */
    compute?: (candles: CandlestickData<UTCTimestamp>[]) => Data[] | undefined;
    /**
     *  Runs when the indicator is enabled; eg. logic to initalize any series/primitives
     * @returns a function that runs on toggle off; eg. logic to teardown any series/primitives
     *          OR a toggle off function and a `nextWhileOn` function:
     *              If `next` is ran whilst the indicator is toggled on this will run afterward
     *              typical use would be `lineSeries.update(data)`
     */
    toggle: ({
        chart,
        series,
        data
    }: {
        chart: IChartApi;
        series: ISeriesApi<'Candlestick'>;
        data: Data[];
    }) => (() => void) | ToggleCleanup<Data>;
    /**
     *  This must be true to begin computing the indicator; eg. !!get(importantIndicatorData)
     */
    enabled?: boolean;
}

export interface Indicator<Data> {
    next: (bar: CandlestickData<UTCTimestamp>) => void;
    moment: (bar: CandlestickData<UTCTimestamp>) => void;
    on: () => void;
    off: () => void;
    data?: Data[];
}

export function atomIndicator<Data>(indicatorOptions: (get: Getter) => IndicatorOptions<Data>): Atom<Indicator<Data>> {
    const toggleCleanupAtom = atom<ToggleCleanup<Data>>(undefined);

    const resultAtom = withAtomEffect(
        atomWithReset<Indicator<Data>>({
            next: () => {},
            moment: () => {},
            on: () => {},
            off: () => {},
            data: []
        }),
        (get, set) => {
            // this is not in its own atom so it is torn down and rebuilt when the data changes
            // eg if you defined 'new SMA(20)' we want to run that again on new data
            const options = indicatorOptions(get);
            options.enabled ??= true;

            if (!options.enabled) return;

            const chart = get(stockChartApiAtom);
            const series = get(priceSeriesAtom);

            if (!chart || !series) return;

            // quick fix for MRSI; needs the data, but there's a better way to do this
            const stockData = get(stockBarDataWSQAtom).data as CandlestickData<UTCTimestamp>[];
            if (!stockData || stockData.length == 0) return;
            let data;
            if (stockData && stockData.length !== 0) {
                data = options.compute
                    ? options.compute(stockData)
                    : options.next
                    ? stockData.map((bar) => options.next!(bar))
                    : undefined;
            }

            set(resultAtom, {
                next: (bar) => {
                    const toggleCleanup = get(toggleCleanupAtom);
                    if (!options.next || !toggleCleanup?.nextWhileOn) return;
                    const data = options.next(bar);
                    toggleCleanup.nextWhileOn(data);
                },
                moment: (bar) => {
                    const toggleCleanup = get(toggleCleanupAtom);
                    if (!options.moment || !toggleCleanup?.nextWhileOn) return;
                    const data = options.moment(bar);
                    toggleCleanup.nextWhileOn(data);
                },
                on: () => {
                    const toggleCleanup = get(toggleCleanupAtom);
                    const stockData = get(stockBarDataWSQAtom).data as CandlestickData<UTCTimestamp>[];
                    if (!stockData || stockData.length == 0) return;
                    const data = options.compute
                        ? options.compute(stockData)
                        : options.next
                        ? stockData.map((bar) => options.next!(bar))
                        : undefined;
                    if (toggleCleanup?.toggleOff || !data) return;
                    const newCleanup = options.toggle({
                        chart,
                        series,
                        data
                    });
                    set(toggleCleanupAtom, typeof newCleanup == 'function' ? { toggleOff: newCleanup } : newCleanup);
                },
                off: () => {
                    // // catch errors here, incase chart has already been cleaned up
                    try {
                        get(toggleCleanupAtom)?.toggleOff();
                    } catch {}
                    set(toggleCleanupAtom, undefined);
                },
                data
            });

            return () => {
                get(toggleCleanupAtom)?.toggleOff();
                set(toggleCleanupAtom, undefined);
                set(resultAtom, RESET);
            };
        }
    );
    return resultAtom;
}
