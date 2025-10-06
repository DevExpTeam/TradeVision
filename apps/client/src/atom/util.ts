import { QueryFilters } from '@tanstack/query-core';
import isEqual from 'lodash/isEqual';
import isNil from 'lodash/isNil';

export type TStackResult<T> = {
    result?: T;
    key: Array<string | undefined>;
};
export const _res = <T>(key: Array<string | undefined>, result?: T): TStackResult<T> => {
    return { result, key };
};

type TStack<T> = {
    data?: TStackResult<T>;
    status: 'pending' | 'error' | 'success';
};
export const _unwrapRes = <T>(resultWrapper: TStack<T>, queryFilters?: QueryFilters) => {
    const { data, status } = resultWrapper;
    if (status !== 'success') return;
    if (!data) return;
    const { result, key } = data;
    if (!result) return;
    if (queryFilters) {
        const { queryKey, exact } = queryFilters;
        const match = exact
            ? isEqual(key, queryKey)
            : (queryKey ?? []).filter((x) => !isNil(x)).every((x) => key.includes((x as any).toString()));
        if (!match) return;
    }
    return result;
};
