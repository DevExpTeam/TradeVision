import { OPTION_STRATEGY_SELECT } from '@optionswatch/common';
import { atom } from 'jotai';
import { expirationDatesAtom, optionStrategyAtom } from '../shared';
import { getShortMonth } from '@optionswatch/utils';

export const showMobileExpDateSelectAtom = atom<boolean>(false);

export const optionStrategyOptionsAtom = atom(OPTION_STRATEGY_SELECT);
export const selectedStrategyStatusAtom = atom((get) => {
    const optionStrategy = get(optionStrategyAtom);
    const selectedStrategy = get(optionStrategyOptionsAtom).find(({ value }) => value === optionStrategy);
    return selectedStrategy?.status || 'positive';
});

type GroupedRange = { month: string; year: string; dates: string[] };
export const expirationDateOptionsAtom = atom<Array<GroupedRange> | null>((get) => {
    const expirationDates = get(expirationDatesAtom);
    if (!expirationDates) return null;
    const expDateMap: { [key: string]: GroupedRange } = {};
    for (const dateString of expirationDates) {
        const [year, month] = dateString.split('-');
        const key = `${year}_${month}`;
        if (!expDateMap[key]) {
            expDateMap[key] = {
                month: getShortMonth(dateString),
                year,
                dates: [dateString]
            };
        } else {
            expDateMap[key].dates.push(dateString);
        }
    }
    return Object.values(expDateMap);
});
