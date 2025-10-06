import { ScreenerRecord, ScreenerTickerName } from '@optionswatch/common';

const EXCLUDE_TICKERS_LIST = ['DXY', 'SIX'];

export const filterScreenerRows = <T extends { id: ScreenerTickerName['id'] }>(rows: T[]): T[] =>
    rows.filter((row) => !EXCLUDE_TICKERS_LIST.includes(row.id));
