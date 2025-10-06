// IMPORTANT NOTE:
// We will use version for the settings to keep user settings in local storage updated
// (in case if we change format of the settings we will reset user setting to default state with updated 'version' value to avoid bugs)

import { EventCol, QueryOp, TableSettings } from '@optionswatch/common';
import { atom } from 'jotai';
import { atomWithStorage } from 'jotai/utils';
import moment from 'moment';

// So everytime you change something in the settings please increase 'eventsSettingsVersion' by 1
export const eventsSettingsVersion = 1;

export const defaultFilterState = {
    limit: 30,
    offset: 0,
    sort: [],
    filterControls: [
        {
            columnName: EventCol.DATE,
            operator: QueryOp.BET,
            query: {
                lower: moment().format('YYYY-MM-DD'),
                upper: moment().tz('America/New_York').add(2, 'y').format('YYYY-MM-DD')
            }
        },
        {
            columnName: EventCol.COUNTRY,
            operator: QueryOp.IN,
            query: { lower: 'US', upper: null }
        },
        {
            columnName: EventCol.IMPACT,
            operator: QueryOp.IN,
            query: { lower: 'high,medium', upper: null }
        }
    ],
    uiFilters: [
        {
            id: EventCol.DATE,
            value: 'fromToday'
        },
        {
            id: EventCol.COUNTRY,
            value: ['US']
        },
        {
            id: EventCol.IMPACT,
            value: ['high', 'medium']
        }
    ],
    version: eventsSettingsVersion,
    useLocalTimezone: false
};

const _eventsSettingsAtom = atomWithStorage<TableSettings<EventCol, EventCol>>('events-settings', defaultFilterState);

export const eventsSettingsAtom = atom(
    (get) => get(_eventsSettingsAtom),
    (_, set, args: TableSettings<EventCol, EventCol>, reset?: boolean) => {
        set(
            _eventsSettingsAtom,
            reset
                ? defaultFilterState
                : (prev) => {
                      return {
                          filterControls: args.filterControls ?? [],
                          sort: args.sort || [],
                          limit: prev.limit,
                          uiFilters: args.uiFilters,
                          selectedTab: args.selectedTab,
                          version: eventsSettingsVersion,
                          useLocalTimezone: args.useLocalTimezone
                      };
                  }
        );
    }
);
