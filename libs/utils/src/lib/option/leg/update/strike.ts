import _ from 'lodash';
import { isBetween } from '../../../common';

// export const getClosestStrikeMark = (args: {
//     query: number;
//     strikeMarks: Array<{ value: number; label: string }>;
//     shift?: number;
// }) => {
//     const { query, strikeMarks, shift } = args;
//     const strikes = strikeMarks.map((x) => x.value);
//     const { strike, index } = getClosestStrike({ query, allAvailableStrikes: strikes });
//     if (shift && strikes[index + shift]) {
//         return { strike: strikes[index + shift], index: index + shift };
//     }
//     return { strike, index };
// };

export function getClosestStrike(args: { query: number; allAvailableStrikes: Array<number>; shift?: number }): {
    strike: number;
    index: number;
} {
    const shift = args.shift || 0;
    const sortedStrikes = args.allAvailableStrikes.sort((a, b) => a - b);

    // Out of range on the lower end
    if (args.query <= sortedStrikes[0]) {
        const finalIndex = Math.min(Math.max(0, shift), sortedStrikes.length - 1);
        return { strike: sortedStrikes[finalIndex], index: finalIndex };
    }
    // Out of range on the upper end
    const lastIndex = sortedStrikes.length - 1;
    if (args.query >= sortedStrikes[lastIndex]) {
        const finalIndex = Math.min(lastIndex + shift, lastIndex);
        return { strike: sortedStrikes[finalIndex], index: finalIndex };
    }

    let selectedIndex = 0;
    for (let i = 0; i < sortedStrikes.length; i++) {
        const thisStrike = sortedStrikes[i];
        const nextStrike = sortedStrikes[i + 1];
        if (!thisStrike || !nextStrike) {
            break;
        }
        if (isBetween(args.query, thisStrike, nextStrike)) {
            if (args.query - thisStrike < nextStrike - args.query) {
                selectedIndex = i;
                break;
            }
            selectedIndex = i + 1;
            break;
        }
    }
    // Make sure we don't go out of bounds on both ends
    const finalIndex = Math.min(Math.max(selectedIndex + shift, 0), sortedStrikes.length - 1);
    return { strike: sortedStrikes[finalIndex], index: finalIndex };
}

export function getInitialStrikeValues(args: { lastPrice: number; numTrades: number; strikes: Array<number> }) {
    const { lastPrice, numTrades: numStrikes, strikes } = args;
    const { strike, index } = getClosestStrike({
        query: lastPrice,
        allAvailableStrikes: strikes
    });
    if (_.isNil(strike) || _.isNil(index)) {
        throw new Error('Could not find closest strike');
    }

    if (args.numTrades === 1) {
        return [strikes[index] ?? strike];
    } else if (args.numTrades === 2) {
        const firstValue = strikes[index - 1] ?? strike;
        const secondValue = strikes[index + 1] ?? strike;
        return [firstValue, secondValue];
    } else if (args.numTrades === 3) {
        const firstValue = strikes[index - 2] ?? strikes[index - 1] ?? strike;
        const secondValue = strikes[index] ?? strike;
        const thirdValue = strikes[index + 2] ?? strikes[index + 1] ?? strike;
        return [firstValue, secondValue, thirdValue];
    } else if (numStrikes === 4) {
        if (strikes.length <= 4) {
            return [strikes[0], strikes[0], strikes[2], strikes[2]];
        }
        if (strikes.length <= 20) {
            const midIndex = Math.round(strikes.length / 2) - 1;
            return [strikes[midIndex - 2], strikes[midIndex - 1], strikes[midIndex + 1], strikes[midIndex + 2]];
        }

        let icStrikeValues: Array<number> = [];
        for (let i = 4; i > 1; i--) {
            const firstValue = strikes[index - i];
            const secondValue = strikes[index - i + 1];
            const thirdValue = strikes[index + i - 1];
            const lastValue = strikes[index + i];
            if (firstValue && lastValue) {
                icStrikeValues = [firstValue, secondValue, thirdValue, lastValue];
            }
        }
        return icStrikeValues;
    } else {
        throw new Error('Strategy not supported');
    }
}
