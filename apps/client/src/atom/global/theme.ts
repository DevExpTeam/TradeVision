import { atom } from 'jotai';
import { atomEffect } from 'jotai-effect';
import { atomWithStorage } from 'jotai/utils';

export enum ThemeTW {
    Light = 'light',
    Dark = 'dark'
}

const getInitialTheme = (): ThemeTW => {
    if (typeof window === 'undefined') return ThemeTW.Dark;
    return (localStorage.getItem('theme') as ThemeTW) || ThemeTW.Dark;
};

export const _themeTWAtom = atomWithStorage<ThemeTW>('theme', getInitialTheme());

export const themeTWAtom = atom(
    (get) => get(_themeTWAtom),
    (get, set, newTheme: ThemeTW) => {
        // document.documentElement.setAttribute('data-theme', newTheme);
        set(_themeTWAtom, newTheme);
    }
);

export const themeTWEAtom = atomEffect((get) => {
    const theme = get(themeTWAtom);
    document.documentElement.setAttribute('data-theme', theme);
});

export const isDarkAtom = atom((get) => get(themeTWAtom) === ThemeTW.Dark);

const TailwindColorVars = [
    '--color-palette-gray-500',
    '--color-palette-gray-600',
    '--color-palette-gray-700',
    '--color-palette-gray-800',
    '--color-palette-green-400',
    '--color-palette-green-500',
    '--color-palette-green-600',
    '--color-palette-red-400',
    '--color-palette-red-500',
    '--color-palette-red-600',
    '--color-palette-blue-400',
    '--color-palette-blue-500',
    '--color-palette-black',
    '--color-palette-white',

    '--color-palette-indicator-ma-20',
    '--color-palette-indicator-ma-50',
    '--color-palette-indicator-ma-150',
    '--color-palette-indicator-ma-200',
    '--color-palette-indicator-rsi-15',
    '--color-palette-indicator-mrsi',
    '--color-palette-indicator-breakout',
    '--color-palette-indicator-trend',
    '--color-palette-indicator-trend-negative',
    '--color-palette-indicator-bb-20'

    // any more that we need in js
] as const;

export type TailwindColorRecord = Record<(typeof TailwindColorVars)[number], string>;

export const tailwindColorsAtom = atom(() => {
    const styles = getComputedStyle(document.documentElement);

    const finalStyles: Partial<TailwindColorRecord> = {};
    for (const colorVar of TailwindColorVars) {
        finalStyles[colorVar] = styles.getPropertyValue(colorVar);
    }
    return finalStyles as TailwindColorRecord;
});
