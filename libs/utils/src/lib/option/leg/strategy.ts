import { CommissionValue, OptionChartData, OptionLeg, OptionStrategy, XyCoord } from '@optionswatch/common';
import _ from 'lodash';
import { getSignChange } from '../../common';
import {
    calcAverageIV,
    getDynamicOptionPortfolioValue,
    getInitialPayoffByCommission,
    getNetCreditOrDebit,
    getOptionBasis,
    getOptionBuyOrSell,
    getOptionCallOrPut,
    getOptionContracts,
    getOptionStrike,
    getPayoff,
    getTheoreticalProfitOrLossForOrder
} from '../../option';

// we don't use actual inf because we need +inf and -inf to cancel out!
const FAKE_INF = 1000000000;

// export const getLineParams = (pointOne: XyCoord, pointTwo: XyCoord) => {
//     const m = (pointTwo.y - pointOne.y) / (pointTwo.x - pointOne.x);
//     const c = pointOne.y - m * pointOne.x;
//     return { m, c };
// };

// export const getBreakEvenPoint = (pointOne: XyCoord, pointTwo: XyCoord) => {
//     const { m, c } = getLineParams(pointOne, pointTwo);
//     // 0 = mx + c
//     return -c / m;
// };

// export const getShortLongLegs = (legs: Array<OptionLeg>) => {
//     const longLeg = legs.filter((leg) => leg.trait?.buyOrSell === 'buy')[0];
//     const shortLeg = legs.filter((leg) => leg.trait?.buyOrSell === 'sell')[0];

//     const longPrice = getOptionPrice(longLeg);
//     const shortPrice = getOptionPrice(shortLeg);

//     const longStrike = getOptionStrike(longLeg);
//     const shortStrike = getOptionStrike(shortLeg);

//     if (_.isNil(longPrice) || _.isNil(shortPrice) || _.isNil(longStrike) || _.isNil(shortStrike)) {
//         throw new Error(
//             `Legs do not have prices: ${JSON.stringify({
//                 longPrice,
//                 shortPrice,
//                 longStrike: longStrike,
//                 shortStrike: shortStrike
//             })}}`
//         );
//     }
//     return {
//         longPrice,
//         shortPrice,
//         longStrike: longStrike,
//         shortStrike: shortStrike
//     };
// };

function getAllStrikes(legs: Array<OptionLeg>): Array<number> {
    return Array.from(new Set(legs.map(getOptionStrike)));
}

function getPayoffsAt(legs: Array<OptionLeg>, spots: Array<number>) {
    return spots.map((spot) => getPayoff(legs, spot));
}

// Get the whole range of strikes in order to calculate the max profit / loss and work out if it's infinite
function getPointsOfInterest(legs: Array<OptionLeg>): Array<number> {
    return [0, ...getAllStrikes(legs), FAKE_INF];
}

function getBreakevens(legs: Array<OptionLeg>, initialCommissionPayoff: number): Array<number> {
    const breakEvenStrikes: number[] = [];
    const spots = getPointsOfInterest(legs);
    const payoffsWithoutCommission = getPayoffsAt(legs, spots);
    const payoffs = payoffsWithoutCommission.map((payoff) => payoff - initialCommissionPayoff);
    // Checking the last value of payoffs because it can only be infinity in one direction (because lower bound is cap at stock price being at $0)
    const isInfPayoff = Math.abs(payoffs[payoffs.length - 1]) > FAKE_INF / 2;
    // Default last index is -1 since we always fetch the next value so we need to stop at the second last index
    // -2 if it's infinite payoff to exclude the infinite value
    const lastIndex = isInfPayoff ? -2 : -1;
    // Calculate the strike points where gradient changes sign and those are the breakeven points
    spots.slice(0, lastIndex).forEach((spot, i) => {
        const [thisPayoff, nextPayoff] = [payoffs[i], payoffs[i + 1]];
        const signChanged = getSignChange(thisPayoff, nextPayoff);
        if (signChanged) {
            const m = (nextPayoff - thisPayoff) / (spots[i + 1] - spot);
            const c = thisPayoff - m * spot;
            breakEvenStrikes.push(Math.round((-c / m) * 100) / 100);
        }
    });
    if (isInfPayoff) {
        // Instead of infinity, we get a value at the spot where the payoff is infinite
        const [aSpot, aPayoff] = [spots[spots.length - 2], payoffs[payoffs.length - 2]];
        const y = getPayoff(legs, aSpot + 1) - initialCommissionPayoff;
        const m = y - aPayoff;
        const c = aPayoff - m * aSpot;
        if (spots[spots.length - 2] < -c / m) breakEvenStrikes.push(Math.round((-c / m) * 100) / 100);
    }
    return breakEvenStrikes;
}
function getDynamicBreakevens(legs: Array<OptionLeg>, initialCommissionPayoff: number): Array<number> {
    const breakEvenStrikes: number[] = [];
    const spots = getPointsOfInterest(legs);
    const payoffsWithoutCommission = getPayoffsAt(legs, spots);
    const payoffs = payoffsWithoutCommission.map((payoff) => payoff - initialCommissionPayoff);
    // Checking the last value of payoffs because it can only be infinity in one direction (because lower bound is cap at stock price being at $0)
    const isInfPayoff = Math.abs(payoffs[payoffs.length - 1]) > FAKE_INF / 2;
    // Default last index is -1 since we always fetch the next value so we need to stop at the second last index
    // -2 if it's infinite payoff to exclude the infinite value
    const lastIndex = isInfPayoff ? -2 : -1;
    // Calculate the strike points where gradient changes sign and those are the breakeven points
    spots.slice(0, lastIndex).forEach((spot, i) => {
        const [thisPayoff, nextPayoff] = [payoffs[i], payoffs[i + 1]];
        const signChanged = getSignChange(thisPayoff, nextPayoff);
        if (signChanged) {
            const m = (nextPayoff - thisPayoff) / (spots[i + 1] - spot);
            const c = thisPayoff - m * spot;
            breakEvenStrikes.push(Math.round((-c / m) * 100) / 100);
        }
    });
    if (isInfPayoff) {
        // Instead of infinity, we get a value at the spot where the payoff is infinite
        const [aSpot, aPayoff] = [spots[spots.length - 2], payoffs[payoffs.length - 2]];
        const y = getPayoff(legs, aSpot + 1) - initialCommissionPayoff;
        const m = y - aPayoff;
        const c = aPayoff - m * aSpot;
        if (spots[spots.length - 2] < -c / m) breakEvenStrikes.push(Math.round((-c / m) * 100) / 100);
    }
    return breakEvenStrikes;
}

const getMaxProfit = (legs: Array<OptionLeg>): number => {
    const val = Math.max(...getPayoffsAt(legs, getPointsOfInterest(legs)));
    return val > FAKE_INF / 2 ? Infinity : val;
};

const getMaxLoss = (legs: Array<OptionLeg>): number => {
    const val = Math.min(...getPayoffsAt(legs, getPointsOfInterest(legs)));
    return val < -FAKE_INF / 2 ? -Infinity : val;
};

export const getEstMargin = (args: {
    strategy: OptionStrategy;
    legs: Array<OptionLeg>;
    lastAssetPrice: number;
}): number | undefined => {
    const { strategy, legs, lastAssetPrice } = args;
    if ([OptionStrategy.SHORT_CALL, OptionStrategy.SHORT_PUT].includes(strategy)) {
        return legs.reduce((total: number, leg: OptionLeg) => {
            const basis = getOptionBasis(leg, lastAssetPrice);
            const margin = getSingleOptionRequirement(leg, lastAssetPrice);
            const numContracts = getOptionContracts(leg);
            return (total += (margin - basis) * numContracts);
        }, 0);
    }
    if ([OptionStrategy.BULL_PUT_SPREAD, OptionStrategy.BEAR_CALL_SPREAD].includes(strategy)) {
        const longLeg = legs.find((leg) => getOptionBuyOrSell(leg) === 'buy');
        const shortLeg = legs.find((leg) => getOptionBuyOrSell(leg) === 'sell');
        if (!longLeg || !shortLeg) return undefined;
        const longMargin = getOptionStrike(longLeg) * getOptionContracts(longLeg);
        const shortMargin = getOptionStrike(shortLeg) * getOptionContracts(shortLeg);
        return Math.abs(longMargin - shortMargin);
    }
    if ([OptionStrategy.SHORT_STRANGLE].includes(strategy)) {
        const callLeg = legs.find((leg) => getOptionCallOrPut(leg) === 'call');
        const putLeg = legs.find((leg) => getOptionCallOrPut(leg) === 'put');
        if (!callLeg || !putLeg) return undefined;
        const callNumContracts = getOptionContracts(callLeg);
        const putNumContracts = getOptionContracts(putLeg);
        const callMargin = getSingleOptionRequirement(callLeg, lastAssetPrice) * callNumContracts;
        const putMargin = getSingleOptionRequirement(putLeg, lastAssetPrice) * putNumContracts;
        const callBasis = getOptionBasis(callLeg, lastAssetPrice);
        const putBasis = getOptionBasis(putLeg, lastAssetPrice);

        const aggMargin =
            callMargin > putMargin ? callMargin + putBasis * putNumContracts : putMargin + callBasis * callNumContracts;
        const aggMaginTwo = legs
            .map((leg) => getOptionBasis(leg, lastAssetPrice) * getOptionContracts(leg))
            .reduce((total, basis) => total + basis);
        return aggMargin - aggMaginTwo;
    }
    return undefined;
};

const getSingleOptionRequirement = (leg: OptionLeg, lastAssetPrice: number): number => {
    const isCall = getOptionCallOrPut(leg) === 'call';
    const strike = getOptionStrike(leg);
    const basis = getOptionBasis(leg, lastAssetPrice);
    const basisPlus = basis + 0.1 * strike;
    const remain = isCall ? Math.max(strike - lastAssetPrice, 0) : Math.max(lastAssetPrice - strike, 0);
    return Math.max(basis + 0.2 * lastAssetPrice - remain, basisPlus);
};

export const getPointsAtExp = (args: {
    minStrike: number;
    maxStrike: number;
    legs: Array<OptionLeg>;
    commissionValue: CommissionValue;
    dynamicExpiry: number;
    initialExpiry: number;
    dynamicVolatility: number;
}): OptionChartData => {
    const { minStrike, maxStrike, legs, commissionValue, dynamicExpiry, initialExpiry, dynamicVolatility } = args;
    // plot
    const initialValue = getNetCreditOrDebit(legs, commissionValue);
    // const numberOfTrades = legs.length;
    // const commissionPerTrade = commssionValue.perTrade || 0;
    // const commissionPerContract = commssionValue.perContract || 0;
    // let numberOfContracts = 0;
    // for (let i = 0; i < numberOfTrades; i++) {
    //     numberOfContracts += (legs[i].quantity?.contracts || NUM_CONTRACTS_UNIT) / 100;
    // }
    // const initialCommissionPayoff = commissionPerContract * numberOfContracts + commissionPerTrade * numberOfTrades;
    const initialCommissionPayoff = getInitialPayoffByCommission(legs, commissionValue);
    const averagedIV = calcAverageIV(legs);
    if (dynamicExpiry == initialExpiry && averagedIV == dynamicVolatility) {
        const maxLoss = getMaxLoss(legs) - initialCommissionPayoff;
        const maxProfit = getMaxProfit(legs) - initialCommissionPayoff;
        const breakevens = getBreakevens(legs, initialCommissionPayoff);
        const xRange = [minStrike, ...getAllStrikes(legs), maxStrike];
        const data: Array<XyCoord> = [
            ...getPayoffsAt(legs, xRange).map((y, i) => ({ x: xRange[i], y: y - initialCommissionPayoff })),
            ...breakevens.map((x) => ({ x, y: 0, isBreakEven: true }))
        ];
        return {
            data,
            minStrike: minStrike,
            maxStrike: maxStrike,
            maxLoss: maxLoss,
            maxProfit: maxProfit,
            breakEvenPointArray: breakevens,
            unrealizedLoss: initialCommissionPayoff,
            initialBreakEvenPointArray: breakevens
        };
    } else {
        const interestRate = 0.05;
        const dividendRate = 0;
        // const maxLoss =
        //     Math.min(
        //         ...getPointsOfInterest(legs).map((value, index) =>
        //             getDynamicOptionPortfolioValue(legs, value, dynamicExpiry, interestRate, dividendRate)
        //         )
        //     ) - initialCommissionPayoff;
        const maxLoss = getMaxLoss(legs) - initialCommissionPayoff;
        const maxProfit = getMaxProfit(legs) - initialCommissionPayoff;
        const breakevens = getBreakevens(legs, initialCommissionPayoff);
        const numberOfPlotPoints = 1001;
        const newRange = new Array(numberOfPlotPoints).fill(0);
        newRange[0] = minStrike;
        newRange[numberOfPlotPoints - 1] = maxStrike;

        const delta = (maxStrike - minStrike) / (numberOfPlotPoints - 1);
        for (let i = 1; i < numberOfPlotPoints - 1; i++) {
            newRange[i] = newRange[0] + delta * i;
        }
        const xRange = [minStrike, ...getAllStrikes(legs), maxStrike];
        const dynamicBreakevens: number[] = [];
        const yArray: number[] = [];
        const data: Array<XyCoord> = [
            ...newRange.map((x, i) => {
                {
                    const y =
                        getDynamicOptionPortfolioValue(
                            legs,
                            x,
                            initialExpiry - dynamicExpiry,
                            interestRate,
                            dividendRate,
                            dynamicVolatility
                        ) - initialValue;
                    yArray.push(y);
                    if ((y > 0 && yArray[i - 1] < 0) || (y < 0 && yArray[i - 1] > 0) || y == 0) {
                        if (i > 0) {
                            const a = Math.abs(newRange[i - 1]);
                            const b = Math.abs(x);

                            dynamicBreakevens.push((x * a + newRange[i - 1] * b) / (a + b));
                        }
                    }
                    return {
                        x: x,
                        y: y
                    };
                }
            }),
            ...dynamicBreakevens.map((x) => ({ x, y: 0, isBreakEven: true }))
        ];
        return {
            data,
            minStrike: minStrike,
            maxStrike: maxStrike,
            maxLoss: maxLoss,
            maxProfit: maxProfit,
            breakEvenPointArray: dynamicBreakevens,
            unrealizedLoss: initialCommissionPayoff,
            initialBreakEvenPointArray: breakevens
        };
    }
};

export const getPointsTheo = (args: {
    minStrike: number;
    maxStrike: number;
    legs: Array<OptionLeg>;
    volatility: number; // yearly IV
    interestRate: number; // risk-free rate
    percentOfTimeToExp: number; // 0 to 1, % of time remaining to exp to calculate graph for. 1 = today, 0 = expiration
    americanOrEuropeanOptionType: string;
}): OptionChartData => {
    const { minStrike, maxStrike, legs, volatility, interestRate, percentOfTimeToExp, americanOrEuropeanOptionType } =
        args;
    const maxLoss = getMaxLoss(legs);
    const maxProfit = getMaxProfit(legs);
    const xRange = _.range(minStrike, maxStrike, (maxStrike - minStrike) / 50);
    const data = xRange.map((x) => {
        const y = getTheoreticalProfitOrLossForOrder({
            lastPrice: x,
            volatility,
            interestRate,
            percentOfTimeToExp,
            legs,
            americanOrEuropeanOptionType
        });
        return { x, y };
    });
    return {
        data,
        minStrike: minStrike,
        maxStrike: maxStrike,
        maxLoss: maxLoss,
        maxProfit: maxProfit,
        breakEvenPointArray: [],
        initialBreakEvenPointArray: []
    };
};
