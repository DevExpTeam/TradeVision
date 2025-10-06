import { TAB_MENU } from '@optionswatch/common';
import { atom } from 'jotai';

export * from './mobile';

export const activeTabAtom = atom<TAB_MENU>(TAB_MENU.Screener);

export const isTabbarExpandedAtom = atom<boolean>(false);
