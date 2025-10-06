import _ from 'lodash';

export function checkExist(value?: string) {
    if (!value) {
        throw new Error(`Missing value`);
    }
}

export const parseCsv = (csvString: string) => {
    const rows = csvString.split('\n');
    const headers = rows[0].split(',');
    const data = rows.slice(1).map((row) => {
        const values = row.split(',');
        return headers.reduce((obj, header, index) => {
            obj[header] = values[index];
            return obj;
        }, {} as { [key: string]: string });
    });
    return data;
};

export function getRandomElement<T>(list: Array<T>) {
    return list[Math.floor(Math.random() * list.length)];
}

export const getUniqueArray = <T>(arr: Array<T>): Array<T> => _.uniqWith(arr, _.isEqual);

export const filterChangedValues = <T extends Record<string, any>>(
    oldObject: Record<string, any>,
    newObject: T
): Partial<T> => _.pickBy<T>(newObject, (value, key) => value !== oldObject[key]);

export const convertStringsToSelectObjects = (list: string[]): { label: string; value: string }[] =>
    list.map((item) => ({ label: item, value: item }));

export const sumArrays = (arr: Array<Array<number>>): Array<number> => {
    const sumTwoArrays = (arr1: Array<number>, arr2: Array<number>): Array<number> => {
        if (arr1.length !== arr2.length) {
            throw new Error('Arrays must be same length');
        }
        return arr1.map((num, index) => num + arr2[index]);
    };
    const firstArray = arr.shift();
    return arr.reduce((acc, curr) => sumTwoArrays(acc, curr), firstArray ?? []);
};

export const findNextNumber = (num: number, arr: Array<number>, shift: number): number => {
    return arr[arr.indexOf(num) + shift];
};

export const applyRangeToArray = (arr: Array<number>, min: number, max: number): Array<number> => {
    return arr.filter((num) => _.inRange(num, min, max));
};

export type Newable<T> = { new (...args: any[]): T };

export const describeClass = <T>(typeOfClass: Newable<T>) => {
    const a = new typeOfClass();
    const array = Object.getOwnPropertyNames(a);
    return array;
};

export const dedupAndMergeArrays = <T>(oldArray: Array<T>, newArray: Array<T>, deDupField: string): Array<T> => {
    const deduped = _.unionBy(newArray, oldArray, deDupField);
    return deduped;
};
