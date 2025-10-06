export function cnd(x: number): number {
    if (x < 0) return 1 - cnd(-x);
    const t = 1 / (1 + 0.2316419 * x);
    return (
        1 -
        (Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI)) *
            t *
            (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + 1.330274429 * t))))
    );
}

export function cbnd(x1: number, x2: number, correlation: number) {
    const arr1 = [0.018854042, 0.038088059, 0.0452707394, 0.038088059, 0.018854042];
    const arr2 = [0.04691008, 0.23076534, 0.5, 0.76923466, 0.95308992];
    let res = 0;
    for (let i = 0; i <= 4; i++) {
        const s = arr2[i] * correlation;
        const c = 1 - s ** 2;
        res += (arr1[i] * Math.exp((2 * x1 * x2 * s - x1 ** 2 - x2 ** 2) / c / 2)) / Math.sqrt(c);
    }
    return correlation * res + cnd(x1) * cnd(x2);
}

export function stdpdf(x: number) {
    return Math.exp(-Math.pow(x, 2) / 2) / 2.5066282746310002;
}

export const argMax = (arr: number[], useAbs = false): number => {
    return arr.reduce((iMax, x, i, arr) => {
        return (useAbs ? Math.abs(x) : x) > (useAbs ? Math.abs(arr[iMax]) : arr[iMax]) ? i : iMax;
    }, 0);
};

export const argMin = (arr: number[], useAbs = false): number => {
    return arr.reduce((iMin, x, i, arr) => {
        return (useAbs ? Math.abs(x) : x) < (useAbs ? Math.abs(arr[iMin]) : arr[iMin]) ? i : iMin;
    }, 0);
};

export const signDiff = (arr: number[]): number[] => {
    return arr.slice(1).map((v, i) => Math.sign(v) - Math.sign(arr[i]));
};

export const zeroCross = (args: { totalGamma: number[]; levels: number[] }): number => {
    const { totalGamma, levels } = args;
    if (totalGamma.length !== levels.length) {
        throw new Error('totalGamma and levels must have the same length');
    }
    const flipIndex = argMax(signDiff(totalGamma));
    return (levels[flipIndex] + levels[flipIndex + 1]) / 2;
};
