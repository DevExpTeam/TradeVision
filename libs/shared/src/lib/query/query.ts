import {
    Between,
    Equal,
    In,
    LessThan,
    LessThanOrEqual,
    MoreThan,
    MoreThanOrEqual,
    Not,
    FindOperator,
    And
} from 'typeorm';
import { decodeString, parseStringToType } from '@optionswatch/utils';
import { QueryOp } from '@optionswatch/common';

export const combineQueries = (queryArray: Array<{ [key: string]: FindOperator<string> }>) => {
    const firstLoop: { [key: string]: Array<FindOperator<string>> } = {};
    for (const query of queryArray) {
        for (const [field, findOp] of Object.entries(query)) {
            if (firstLoop[field]) {
                firstLoop[field] = [...firstLoop[field], findOp];
            } else {
                firstLoop[field] = [findOp];
            }
        }
    }
    const finalQuery = {};
    for (const [field, findOps] of Object.entries(firstLoop)) {
        finalQuery[field] = findOps.length === 1 ? findOps[0] : And(...findOps);
    }
    return finalQuery;
};

const _translateQuery = (fieldName: string, query: string) => {
    const [op, valOne, valTwo] = query.split('|');
    const parsedValOne = parseStringToType(valOne);
    const parsedValTwo = parseStringToType(valTwo);
    if (op === QueryOp.BET) {
        return { [fieldName]: Between(parsedValOne, parsedValTwo) };
    }
    if (op === QueryOp.GT) {
        return { [fieldName]: MoreThan(parsedValOne) };
    }
    if (op === QueryOp.GTE) {
        return { [fieldName]: MoreThanOrEqual(parsedValOne) };
    }
    if (op === QueryOp.LT) {
        return { [fieldName]: LessThan(parsedValOne) };
    }
    if (op === QueryOp.LTE) {
        return { [fieldName]: LessThanOrEqual(parsedValOne) };
    }
    if (op === QueryOp.IN) {
        return { [fieldName]: In(valOne.split(',')) };
    }
    if (op === QueryOp.NIN) {
        return { [fieldName]: Not(In(valOne.split(','))) };
    }
    if (op === QueryOp.EQ) {
        return { [fieldName]: valOne };
    }
    if (op === QueryOp.NE) {
        return { [fieldName]: Not(Equal(valOne)) };
    }
    throw new Error(`Operator not implemented: ${op}`);
};

export const decodeQuery = (query: string) => {
    const queryObject = JSON.parse(decodeString(query)) as {
        [key: string]: string;
    };
    let finalQuery = {};
    Object.entries(queryObject).forEach(([fieldName, query]) => {
        const curQuery = _translateQuery(fieldName, query);
        finalQuery = { ...finalQuery, ...curQuery };
    });
    return finalQuery;
};
