import {
    TableSettings,
    TrendsAiVersion,
    TRENDS_AI_VERSIONS_CONFIG,
    ColumnSetting,
    Watchlist
} from '@optionswatch/common';
import { ScreenerCol } from '@optionswatch/common';
import { atom } from 'jotai';
import { atomWithStorage } from 'jotai/utils';
import { IPriceLine } from 'lightweight-charts';

// IMPORTANT NOTE:
// We will use version for the settings to keep user settings in local storage updated
// (in case if we change format of the settings we will reset user setting to default state with updated 'version' value to avoid bugs)
// So everytime you change something in the settings please increase 'screenerSettingsVersion' by 1
export const screenerSettingsVersion = 3;

export const defaultFilterState = {
    limit: 30,
    offset: 0,
    sort: [],
    filterControls: [],
    version: screenerSettingsVersion
};

const _screenerSettingsAtom = atomWithStorage<TableSettings<ScreenerCol, ScreenerCol>>(
    'screener-settings',
    defaultFilterState
);

export const screenerSettingsAtom = atom(
    (get) => get(_screenerSettingsAtom),
    (_, set, args: TableSettings<ScreenerCol, ScreenerCol>, reset?: boolean) => {
        set(
            _screenerSettingsAtom,
            reset
                ? defaultFilterState
                : (prev) => {
                      return {
                          filterControls: args.filterControls ?? [],
                          sort: args.sort || [],
                          limit: prev.limit,
                          uiFilters: args.uiFilters,
                          globalFilter: args.globalFilter,
                          selectedTab: args.selectedTab,
                          trendAlertType: args.trendAlertType,
                          version: screenerSettingsVersion
                      };
                  }
        );
    }
);

export const screenerColumnsAtom = atomWithStorage<ColumnSetting[]>('screener-columns', []);

export const selectedWatchlistAtom = atomWithStorage<Watchlist['id'] | undefined>('selected-watchlist', undefined);

export const trendsAiVersionAtom = atomWithStorage<TrendsAiVersion>(
    'trendsAI-version',
    TRENDS_AI_VERSIONS_CONFIG[0].value
);

export const screenerSearchAtom = atom<string | undefined>(undefined);

export const vizDrawerOpenAtom = atomWithStorage<boolean>('viz-drawer-open', false);

export const gexPriceLinesAtom = atom<IPriceLine[] | undefined>(undefined);
export const supportPriceLinesAtom = atom<IPriceLine[] | undefined>(undefined);
