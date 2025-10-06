import { GREEN_HEX, GradientSegment, OptionLeg, OptionLegDetailsMap, RED_HEX, XyCoord } from '@optionswatch/common';
import { getClosestStrike, getPayoff, getSignChange, getUniqueArray } from '@optionswatch/utils';
import { Gaussian } from 'gaussian';
import _ from 'lodash';
function getAtmStrike(args: { lastPrice: number; allAvailableStrikes: Array<number> }): number {
    const { strike } = getClosestStrike({ query: args.lastPrice, allAvailableStrikes: args.allAvailableStrikes });
    return strike;
}

function getAtmLegs(args: {
    lastPrice: number;
    puts: OptionLegDetailsMap;
    calls: OptionLegDetailsMap;
    allAvailableStrikes: Array<number>;
}) {
    const { lastPrice, allAvailableStrikes, puts, calls } = args;
    const atmStrike = getAtmStrike({ lastPrice, allAvailableStrikes });
    const selectedPutLeg = puts[atmStrike.toFixed(2)];
    const selectedCallLeg = calls[atmStrike.toFixed(2)];
    return { put: selectedPutLeg, call: selectedCallLeg };
}

export function getAtmCombinedIV(args: {
    lastPrice: number;
    puts: OptionLegDetailsMap;
    calls: OptionLegDetailsMap;
    allAvailableStrikes: Array<number>;
}) {
    const { put, call } = getAtmLegs(args);
    const putAtmIV = put?.iv;
    const callAtmIV = call?.iv;
    if (!putAtmIV && !callAtmIV) return 0.1;
    if (!putAtmIV) return callAtmIV;
    if (!callAtmIV) return putAtmIV;
    return (putAtmIV + callAtmIV) / 2;
}

export const getCdfDiff = (priceDist: Gaussian, breakEvenOne?: number, breakEvenTwo?: number) => {
    if (_.isNil(breakEvenOne) && _.isNil(breakEvenTwo)) {
        throw new Error('Must provide at least one break even point');
    }
    if (_.isNil(breakEvenOne) || _.isNil(breakEvenTwo)) {
        if (!_.isNil(breakEvenTwo)) {
            return priceDist.cdf(breakEvenTwo);
        }
        if (!_.isNil(breakEvenOne)) {
            return 1 - priceDist.cdf(breakEvenOne);
        }
    }
    if (!_.isNil(breakEvenOne) && !_.isNil(breakEvenTwo)) {
        return priceDist.cdf(breakEvenTwo) - priceDist.cdf(breakEvenOne);
    }
    return 0;
};
export const getProfitChance = (priceDist: Gaussian, breakEvenPointArray: number[], optionLegs: OptionLeg[]) => {
    const delta = 1;
    const firstSignValue = getPayoff(optionLegs, breakEvenPointArray[0] - delta);
    const numberOfBreakEvenPoints = breakEvenPointArray.length;
    let chanceOfProfit = 0;
    const fakeInf = 1000000000000;
    if (numberOfBreakEvenPoints % 2 == 1) {
        const updatedBEPointArray = breakEvenPointArray.push(fakeInf);
        for (let i = 0; i < updatedBEPointArray; i += 2) {
            chanceOfProfit += getCdfDiff(priceDist, breakEvenPointArray[i], breakEvenPointArray[i + 1]);
        }
        return firstSignValue < 0 ? chanceOfProfit : 1 - chanceOfProfit;
    } else {
        for (let i = 0; i < numberOfBreakEvenPoints; i += 2) {
            chanceOfProfit += getCdfDiff(priceDist, breakEvenPointArray[i], breakEvenPointArray[i + 1]);
        }
        return firstSignValue < 0 ? chanceOfProfit : 1 - chanceOfProfit;
    }
};

const getFirstHexColor = (y: number, lastPoint: XyCoord) => {
    if (y === 0) {
        return lastPoint.y > 0 ? GREEN_HEX : RED_HEX;
    }
    return y > 0 ? GREEN_HEX : RED_HEX;
};

const getHexColor = (y: number) => {
    return y > 0 ? GREEN_HEX : RED_HEX;
};

export const getGradientSegments = (data: Array<XyCoord>): Array<GradientSegment> => {
    const segments: Array<GradientSegment> = [];
    const firstPoint = data[0];
    const lastPoint = data[data.length - 1];
    const xSpan = lastPoint.x - firstPoint.x;
    data.forEach((point, i) => {
        const prevPoint = data[i - 1];
        if (!prevPoint) {
            segments.push({
                percent: '0%',
                hexColor: getFirstHexColor(point.y, firstPoint),
                point,
                opacity: 1
            });
            return;
        }
        const signChange = getSignChange(prevPoint.y, point.y);
        if (!_.isNil(signChange)) {
            const [prevSign, thisSign] = signChange;
            const color = prevSign === 0 ? getHexColor(thisSign) : getHexColor(prevSign);
            const pointToAdd = prevSign === 0 ? prevPoint : point;
            const delta = prevSign === 0 ? 0.5 : -0.5;
            const numericPercent = (100 * (pointToAdd.x - firstPoint.x + delta)) / xSpan;
            segments.push({
                percent: `${numericPercent}%`,
                hexColor: color,
                point: pointToAdd,
                opacity: 1
            });
        }
    });
    const lastSegment = segments[segments.length - 1];
    if (lastSegment.percent !== '100%') {
        segments.push({
            percent: '100%',
            hexColor: lastSegment.hexColor,
            point: lastPoint,
            opacity: 0
        });
    }
    return getUniqueArray(segments);
};
