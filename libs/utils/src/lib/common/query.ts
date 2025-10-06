import { EarningsAlertType, FilterControl, QueryOp, SortControl, SortDir, TableSettings } from '@optionswatch/common';
import { encodeString } from './string';

export const getPaginationSort = (args: {
    sort: string;
    direction: string;
    defaultSort: string;
    defaultDirection: string;
}) => {
    const { sort, direction, defaultSort, defaultDirection } = args;
    const order: Record<string, any> = {};
    if (sort && direction) {
        const sortList = sort.split(',');
        const directionList = direction.split(',');
        sortList.forEach((col, idx) => {
            const curDirection = directionList[idx] as SortDir;
            if (!Object.values(SortDir).includes(curDirection)) {
                throw new Error(`Invalid sort direction: ${direction}`);
            }
            order[col] = curDirection.toUpperCase() as 'ASC' | 'DESC';
        });
    } else {
        order[defaultSort] = defaultDirection.toUpperCase();
    }
    return order;
};

const _checkQuery = (query: string) => {
    if (!query.includes('|')) {
        throw new Error(`Invalid separator. Use | as a separator: ${query}`);
    }
    const [op, valOne, valTwo] = query.split('|');
    if (!Object.values(QueryOp).includes(op as QueryOp)) {
        // throw new Error(`Invalid operator: ${op}`);
        return false;
    }
    if (!valOne) {
        // throw new Error(`No value provided: ${query}`);
        return false;
    }
    if (op === QueryOp.NIN) {
        // throw new Error(`NIN operator not supported: ${query}`);
        return false;
    }
    if (op === QueryOp.BET) {
        if (!valTwo) {
            // throw new Error(`No second value provided for BETWEEN operator: ${query}`);
            return false;
        }
        const numericValOne = parseFloat(valOne);
        const numericValTwo = parseFloat(valTwo);
        if (isNaN(numericValOne) || isNaN(numericValTwo)) {
            // throw new Error(`BETWEEN operator requires numeric values: ${query}`);
            return false;
        }
        return query;
    }
    const gtLtOpList = [QueryOp.GT, QueryOp.GTE, QueryOp.LT, QueryOp.LTE];
    if (gtLtOpList.includes(op as QueryOp)) {
        const numericVal = parseFloat(valOne);
        if (isNaN(numericVal)) {
            // throw new Error(`Operator ${op} requires numeric value: ${query}`);
            return false;
        }
    }
    return true;
};

export const encodeQuery = (queryObject: { [key: string]: string }) => {
    const finalQueryObject: { [key: string]: string } = {};
    Object.entries(queryObject).reduce((acc, [key, value]) => {
        const isValueValid = _checkQuery(value);
        if (!isValueValid) {
            console.error(`Invalid query: ${key}=${value}`);
            return acc;
        } else {
            acc[key] = value;
            return acc;
        }
    }, finalQueryObject);
    return encodeString(JSON.stringify(finalQueryObject));
};

export const makeQuery = <T>(filterControl: Array<FilterControl<T>>) => {
    const queryObject: { [key: string]: string } = {};
    filterControl.forEach((row) => {
        const { columnName, operator, query } = row;
        const queryString =
            operator === QueryOp.BET ? `${operator}|${query.lower}|${query.upper}` : `${operator}|${query.lower}`;
        queryObject[columnName as unknown as string] = queryString;
    });
    return encodeQuery(queryObject);
};

export const makeSortArgs = <T>(sortControl: Array<SortControl<T>>) => {
    const sortList: Array<string> = [];
    const directionList: Array<SortDir> = [];
    sortControl.forEach((row) => {
        sortList.push(row.field as unknown as string);
        directionList.push(row.direction);
    });
    return {
        sort: sortList.join(','),
        direction: directionList.join(',')
    };
};

export const makeTableApiQuery = <X, Y>(settings: TableSettings<X, Y>) => {
    const { filterControls, limit, sort, excludeEarnings, trendAlertType, excludeEtf } = settings;
    const q = filterControls?.length ? makeQuery(filterControls) : undefined;
    const sortArgs = sort?.length ? makeSortArgs(sort) : {};
    const baseQuery: {
        limit: number | undefined;
        exclude_etf?: boolean;
        exclude_earnings?: EarningsAlertType | boolean;
        trend_alert_type?: string;
    } = {
        limit,
        ...sortArgs
    };

    if (!!excludeEarnings && excludeEarnings !== 'include') {
        baseQuery.exclude_earnings = excludeEarnings;
    }

    if (excludeEtf) {
        baseQuery.exclude_etf = excludeEtf;
    }

    if (trendAlertType) {
        baseQuery.trend_alert_type = trendAlertType;
    }

    return q ? { ...baseQuery, q } : baseQuery;
};
