import {
    CommissionValue,
    OptionLeg,
    OptionStrategy,
    RawLeg,
    ScreenerRecord,
    StockChartInterval
} from '@optionswatch/common';
import { getDTE } from '@optionswatch/utils';
import assert from 'assert';
import { atom } from 'jotai';
import { atomEffect } from 'jotai-effect';
import { atomWithStorage } from 'jotai/utils';
import { expirationDatesAtom, screenerRowQAtom, stockChartApiAtom } from '.';
import { priceSeriesAtom } from '../stocks/effect/series';
import { isDailyInterval } from '../stocks/util';

const _selectedExpirationDateIndexAtom = atom<number>(0);
/**
 *   Stores the selected Expiration date.
 *   It's value is derived from an index, so it is guaranteed to be valid for the underlying ticker.
 */
export const expirationDateAtom = atom(
    (get) => {
        const expirationDates = get(expirationDatesAtom);
        if (!expirationDates) return;
        const expirationIndex = get(_selectedExpirationDateIndexAtom);
        // the only invalid index we could have is one that goes off the end; if so, return the last date
        return expirationIndex > expirationDates.length - 1 ? expirationDates.at(-1) : expirationDates[expirationIndex];
    },
    (get, set, newValue: string) => {
        const expirationDates = get(expirationDatesAtom);
        if (!expirationDates) return;
        const expirationIndex = expirationDates.indexOf(newValue as string);
        assert(expirationIndex !== -1);
        set(_selectedExpirationDateIndexAtom, expirationIndex);
    }
);

/**
 *   Used to intialize the expiration date if it exists in the URL.
 */
export const initialExpirationDateAtom = atom<string | undefined>();

export const daysToExpirationAtom = atom<number | undefined>((get) => {
    const expirationDate = get(expirationDateAtom);
    if (!expirationDate) return;
    return getDTE(expirationDate);
});
export const optionStrategyAtom = atom<OptionStrategy>(OptionStrategy.BULL_PUT_SPREAD);

export const optionLegsAtom = atom<Array<OptionLeg> | undefined>(undefined);
export const commissionAtom = atom<CommissionValue>({ perContract: 0, roundTrip: false });

export const expiryAtom = atom<number>(0);
export const hydrateExpiryEAtom = atomEffect((get, set) => {
    const dte = get(daysToExpirationAtom);
    set(expiryAtom, dte ?? 0);
});

/**
 *   Holds the option legs (aims to replace optionLegsAtom)
 */
export const rawLegsAtom = atom<RawLeg[] | undefined>();

/**
 *   Used to initialize option legs if they exist in the URL.
 */
export const initialOptionLegsAtom = atom<RawLeg[] | undefined>();

const _intervalAtom = atom<StockChartInterval>(StockChartInterval.ONE_DAY);
/**
 *   Holds the interval (1min, 5min etc) of the stock chart.
 *   Upon setting this value, the timeScale of the chart will update to enable/disable the time information.
 */
export const intervalAtom = atom(
    (get) => {
        const interval = get(_intervalAtom);
        const chartApi = get(stockChartApiAtom);
        if (chartApi) {
            chartApi.applyOptions({
                timeScale: { timeVisible: !isDailyInterval(interval) }
            });
        }
        return interval;
    },
    (_get, set, newInterval: StockChartInterval) => {
        set(_intervalAtom, newInterval);
    }
);

/**
 *   State of the chart's autoScale.
 *   automatically controls the stock chart
 */
const _autoScaleAtom = atomWithStorage('auto-scale', true);
export const autoScaleAtom = atom(
    (get) => get(_autoScaleAtom),
    (_get, set, val: boolean) => {
        const series = _get(priceSeriesAtom);
        if (series) {
            series.priceScale().applyOptions({ autoScale: val });
        }
        set(_autoScaleAtom, val);
    }
);

/**
 *   [NOTE]: Unless using for a specific purpose, use `tickerAtom` instead.
 */
export const localTickerAtom = atom<string | null>(null);

/**
 *   Holds the ticker displayed on the charts
 *   Whilst this value is stored locally, it will return null if the screener row has not loaded.
 */
export const tickerAtom = atom(
    (get) => {
        const { data } = get(screenerRowQAtom);
        if (!data) return null;
        return get(localTickerAtom);
    },
    (_get, set, newTicker: string) => {
        set(localTickerAtom, newTicker);
    }
);

export const screenerRowAtom = atom<ScreenerRecord | undefined>((get) => {
    const result = get(screenerRowQAtom);
    return result.data; // || get(staticScreenerRowAtom);
});

// export const firstLegStrikeAtom = atom<number | undefined>((get) => {
//     const legs = get(optionLegsAtom);
//     if (!legs) return;
//     return getOptionStrike(legs[0]);
// });

export const chartInitInProgressAtom = atom(true);
