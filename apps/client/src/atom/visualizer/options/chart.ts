import {
    BEAR_STRATEGIES,
    BULL_STRATEGIES,
    NEUTRAL_BOUNDED_STRATEGIES,
    NEUTRAL_UNBOUNDED_STRATEGIES,
    OptionChartData
} from '@optionswatch/common';
import { calcAverageIV, getComputedPoints, getMaxRiskPercent } from '@optionswatch/utils';
import deepEquals from 'fast-deep-equal';
import gaussian from 'gaussian';
import { atom } from 'jotai';
import { atomEffect } from 'jotai-effect';
import { atomWithStorage, selectAtom } from 'jotai/utils';
import isNil from 'lodash/isNil';
import { commissionAtom, daysToExpirationAtom, expiryAtom, optionLegsAtom, optionStrategyAtom } from '../shared';
import { realtimePriceAtom, selectedOptionAtom, staticLastPriceAtom, strikesAtom } from '../shared/data';
import { visiblePriceRangeAtom } from '../stocks';
import { getAtmCombinedIV, getCdfDiff, getProfitChance } from './util';

export const optionChartComputedPointsAtom = atom<OptionChartData | undefined>((get) => {
    const { maxVisiblePrice, minVisiblePrice } = get(visiblePriceRangeAtom) ?? {};
    const [optionLegs, optionStrategy] = [get(optionLegsAtom), get(optionStrategyAtom)];
    const commissionValue = get(commissionAtom);
    const staticLastPrice = get(staticLastPriceAtom);
    const initialExpiry = get(daysToExpirationAtom);
    const dynamicExpiry = get(expiryAtom);
    const dynamicVolatility = get(volatilityAtom);
    if (maxVisiblePrice && minVisiblePrice && optionLegs && optionStrategy && staticLastPrice && initialExpiry) {
        return getComputedPoints({
            minStrike: minVisiblePrice,
            maxStrike: maxVisiblePrice,
            legs: optionLegs,
            strategy: optionStrategy,
            lastAssetPrice: staticLastPrice,
            commissionValue: commissionValue,
            dynamicExpiry: dynamicExpiry,
            initialExpiry: initialExpiry,
            dynamicVolatility: dynamicVolatility
        });
    }
});
export const breakEvenPointsAtom = selectAtom(
    optionChartComputedPointsAtom,
    (data) => data?.breakEvenPointArray,
    deepEquals
);

export const optionChartReadyAtom = atom<OptionChartData | undefined>((get) => {
    const { maxVisiblePrice, minVisiblePrice } = get(visiblePriceRangeAtom) ?? {};
    if (!maxVisiblePrice || !minVisiblePrice) return;
    const computedPoints = get(optionChartComputedPointsAtom);
    if (!computedPoints || !computedPoints.xYMinMax) return;
    return computedPoints;
});

const atmCombinedIVAtom = atom<number | undefined>((get) => {
    const lastPrice = get(staticLastPriceAtom);
    if (!lastPrice) return;
    const optionChainData = get(selectedOptionAtom);
    const allAvailableStrikes = get(strikesAtom);
    if (!allAvailableStrikes) return;
    const { puts, calls } = optionChainData || {};
    if (!puts || !calls || !allAvailableStrikes) return;
    return getAtmCombinedIV({ lastPrice, puts, calls, allAvailableStrikes });
});

export const volatilityAtom = atom<number>(0.2);
export const hydrateVolatilityEAtom = atomEffect((get, set) => {
    const optionLegs = get(optionLegsAtom);
    if (!optionLegs) return;
    const newVolatility = calcAverageIV(optionLegs);
    if (newVolatility) {
        set(volatilityAtom, newVolatility);
    } else {
        const atmCombinedIV = get(atmCombinedIVAtom);
        if (atmCombinedIV) set(volatilityAtom, atmCombinedIV);
    }
});

const impliedPriceDistAtom = atom((get) => {
    const dte = get(daysToExpirationAtom);
    if (!dte) return;
    const lastPrice = get(realtimePriceAtom);
    if (!lastPrice) return;
    const atmCombinedIV = get(atmCombinedIVAtom);
    if (!atmCombinedIV) return;
    const std = lastPrice * atmCombinedIV * Math.sqrt(dte / 365);
    return gaussian(lastPrice, std ** 2);
});

const expectedMoveAtom = atom((get) => {
    const priceDist = get(impliedPriceDistAtom);
    if (!priceDist) return undefined;
    const upper85 = priceDist.ppf(0.925);
    const lower85 = priceDist.ppf(1 - 0.925);
    const upper68 = priceDist.ppf(0.84);
    const lower68 = priceDist.ppf(1 - 0.84);
    return {
        '68': [lower68, upper68],
        '85': [lower85, upper85]
    };
});

export const expectedMovePercentileAtom = atom<'68' | '85'>('68');

export const expectedMoveRangeAtom = atom((get) => {
    const expectedMove = get(expectedMoveAtom);
    const percentile = get(expectedMovePercentileAtom);
    const { xYMinMax } = get(optionChartComputedPointsAtom) ?? {};
    const { xMin, xMax } = xYMinMax ?? {};
    if (!expectedMove || !percentile || !xYMinMax) return undefined;
    const [lower, upper] = expectedMove[percentile];
    const adjustedLower = lower < (xMin ?? 0) ? xMin ?? 0 : lower;
    const adjustedUpper = upper > (xMax ?? 0) ? xMax ?? 0 : upper;
    return [adjustedLower, adjustedUpper];
});

export const chanceOfProfitAtom = atom((get) => {
    // const optionStrategy = get(optionStrategyAtom);
    const [optionLegs, optionStrategy] = [get(optionLegsAtom), get(optionStrategyAtom)];

    const priceDist = get(impliedPriceDistAtom);
    const { maxProfit, maxLoss, initialBreakEvenPointArray } = get(optionChartComputedPointsAtom) ?? {};
    if (isNil(maxProfit) || isNil(maxLoss) || isNil(initialBreakEvenPointArray) || isNil(priceDist)) return undefined;

    let chanceOfProfit = 0;
    if (maxProfit <= 0 && maxLoss <= 0) {
        return { chanceOfProfit: 0, chanceOfProfitPercent: '0%' };
    }
    if (maxProfit == 0 && maxLoss == 0) {
        return { chanceOfProfit: 0, chanceOfProfitPercent: '0%' };
    }
    if (maxProfit >= 0 && maxLoss >= 0) {
        return { chanceOfProfit: 1, chanceOfProfitPercent: '100%' };
    }
    const [breakEven1, breakEven2] = initialBreakEvenPointArray;
    if (initialBreakEvenPointArray.length == 0) return;

    if (BEAR_STRATEGIES.includes(optionStrategy) && breakEven1) {
        chanceOfProfit = priceDist.cdf(breakEven1);
    }
    if (BULL_STRATEGIES.includes(optionStrategy) && breakEven1) {
        chanceOfProfit = 1 - priceDist.cdf(breakEven1);
    }
    if (NEUTRAL_BOUNDED_STRATEGIES.includes(optionStrategy)) {
        chanceOfProfit = getCdfDiff(priceDist, breakEven1, breakEven2);
    }
    if (NEUTRAL_UNBOUNDED_STRATEGIES.includes(optionStrategy)) {
        chanceOfProfit = 1 - getCdfDiff(priceDist, breakEven1, breakEven2);
    }
    // const chanceOfProfitPercent = `${Math.floor(chanceOfProfit * 100)}%`;
    const filteredInitialBreakEvenPointArray = initialBreakEvenPointArray.filter(
        (point): point is number => point !== undefined
    );
    if (!optionLegs) return;
    const profitChance = getProfitChance(priceDist, filteredInitialBreakEvenPointArray, optionLegs);
    const chanceOfProfitPercent = `${Math.floor(profitChance * 100)}%`;

    return { profitChance, chanceOfProfitPercent };
});

export enum PercentageCalculationType {
    CREDIT_DEBIT,
    MAX_LOSS // or margin
}
export const percentageCalculationTypeAtom = atomWithStorage(
    'percentage-calculation-type',
    PercentageCalculationType.CREDIT_DEBIT
);

export const percentageCalculationFunctionAtom = atom((get) => {
    const percentageCalculationType = get(percentageCalculationTypeAtom);
    const { maxProfit, maxLoss, netCreditOrDebit, estMargin } = get(optionChartComputedPointsAtom) ?? {};
    if (!maxProfit || !maxLoss) return () => 0;

    switch (percentageCalculationType) {
        case PercentageCalculationType.CREDIT_DEBIT:
            return (val: number) => (netCreditOrDebit ? (val / Math.abs(netCreditOrDebit)) * 100 : 0);
        case PercentageCalculationType.MAX_LOSS:
            return (val: number) => getMaxRiskPercent({ maxProfit: val, maxLoss, estMargin })?.value ?? 0;
    }
});

export const optionChartDrawerOpenAtom = atomWithStorage('option-chart-open', true);
