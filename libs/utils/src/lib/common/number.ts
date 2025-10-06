///////////////////////////
// Number Utils
///////////////////////////
export function randomNumber(len = 6) {
    const nums: number[] = [];
    for (let i = 0; i < len; i++) {
        nums.push(Math.floor(Math.random() * 10));
    }
    return nums.join('');
}

export const formatNumber = (n: number) => {
    // Use the toLocaleString method to add suffixes to the number
    return n.toLocaleString('en-US', {
        // add suffixes for thousands, millions, and billions
        // the maximum number of decimal places to use
        maximumFractionDigits: 2,
        // specify the abbreviations to use for the suffixes
        notation: 'compact',
        compactDisplay: 'short'
    });
};

export const isBetween = (num: number, min: number, max: number): boolean => num >= min && num <= max;

export const roundTo = (num: number, decimalPlaces: number, intThreshold?: number): number => {
    if (intThreshold && Math.abs(num) > intThreshold) {
        return Math.round(num);
    }
    const multiplier = 10 ** decimalPlaces;
    return Math.round(num * multiplier) / multiplier;
};

export const getSignChange = (first: number, second: number, delta = 0): [-1 | 0 | 1, -1 | 0 | 1] | null => {
    const firstSign = Math.sign(first - delta) as -1 | 0 | 1;
    const secondSign = Math.sign(second - delta) as -1 | 0 | 1;
    if (firstSign === secondSign) {
        return null;
    }
    return [firstSign, secondSign];
};

export const convertDashedDateToSlashDate = (date: string): string => {
    const [year, month, day] = date.split('-');
    return `${year}/${month}/${day}`;
};

export function findClosestNumber(numbers: number[], target: number): number {
    if (numbers.length === 0) {
        throw new Error('Empty list of numbers.');
    }
    let closest = numbers[0];
    let minDifference = Math.abs(target - closest);

    for (let i = 1; i < numbers.length; i++) {
        const currentDifference = Math.abs(target - numbers[i]);
        if (currentDifference < minDifference) {
            closest = numbers[i];
            minDifference = currentDifference;
        }
    }
    return closest;
}

/**
 *  Converts the given number to accounting bracketed format if negative and puts $ sign in front
 */
export function accounting(price: number) {
    return price < 0 ? `$(${-price.toFixed(2)})` : `$ ${price.toFixed(2)}`;
}
