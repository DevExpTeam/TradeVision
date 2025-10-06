import { ScreenerRecord, ScreenerState } from '@optionswatch/common';
import _ from 'lodash';

export const getQueryList = (tableState: ScreenerState) => {
    if (!tableState.searchTicker) {
        return undefined;
    }
    const query = tableState.searchTicker.trim();
    let queryList = [query];
    if (query.includes(',')) {
        queryList = query.split(',');
    } else if (query.includes(' ')) {
        queryList = query.split(/\s+/);
    }
    return queryList.map((x) => x.trim().toUpperCase());
};

const TICKERS_TO_EXCLUDE = ['IUXX'];

export const filterTickerName = (record: ScreenerRecord, queryList?: Array<string>) => {
    if (TICKERS_TO_EXCLUDE.includes(record.id)) {
        return false;
    }
    if (!queryList) {
        return record;
    }
    // Partial search for single ticker
    if (queryList.length === 1) {
        return record.id.startsWith(queryList[0]) || record.name?.toUpperCase().startsWith(queryList[0]);
    }
    return queryList.includes(record.id);
};

export const filterAndSortTickerName = (
    record: ScreenerRecord,
    filterString: string
): { ticker: boolean; name: boolean } => {
    const result = { ticker: false, name: false };

    if (filterString) {
        if (record.id.startsWith(filterString)) {
            result.ticker = true;
        }
        if (record.name?.toUpperCase().startsWith(filterString)) {
            result.name = true;
        }
        return result;
    }
    return result;
};
