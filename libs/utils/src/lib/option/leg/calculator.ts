// import moment from 'moment';
import { CommissionValue, NUM_CONTRACTS_UNIT, OptionChartData, OptionLeg, OptionStrategy } from '@optionswatch/common';
import _ from 'lodash';
import moment from 'moment-timezone';
import { getNowEpoch, roundTo } from '../../common';
import {
    getOptionBuyOrSell,
    getOptionCallOrPut,
    getOptionContracts,
    getOptionIV,
    getOptionPrice,
    getOptionStrike
} from './base';
import { getEstMargin, getPointsAtExp } from './strategy';

export function getDTE(expirationDate: string): number {
    const expirationEpoch = moment
        .tz(expirationDate, 'YYYY-MM-DD', 'America/New_York')
        .hour(16)
        .minute(0)
        .second(0)
        .unix();
    return (expirationEpoch - getNowEpoch()) / 3600 / 24;
}

export function getNetCreditOrDebit(legs: Array<OptionLeg>, commssionValue: CommissionValue): number {
    let total = 0;
    const commssionPerContract = commssionValue?.perContract || 0;
    const roundTipValue = commssionValue.roundTrip == true ? 2 : 1;

    for (const leg of legs) {
        const price = getOptionPrice(leg);
        if (price) {
            const quantity = getOptionContracts(leg);
            const sign = getOptionBuyOrSell(leg) == 'buy' ? 1 : -1;
            total += price * quantity * sign;
            total += (roundTipValue * quantity * commssionPerContract) / 100;
        }
    }
    return total;
}

export function getPayoff(legs: Array<OptionLeg>, queryStrike: number): number {
    let finalPayoff = 0;
    for (const leg of legs) {
        const price = getOptionPrice(leg);
        const strike = getOptionStrike(leg);
        const numContracts = getOptionContracts(leg);
        if (_.isNil(price) || _.isNil(strike)) {
            throw new Error('Price or strike is null');
        }
        const amount =
            getOptionCallOrPut(leg) === 'call'
                ? Math.max(queryStrike - strike - price, -price)
                : Math.max(strike - queryStrike - price, -price);
        finalPayoff += numContracts * (getOptionBuyOrSell(leg) === 'buy' ? amount : -amount);
    }
    return finalPayoff;
}

export function getMaxRiskPercent(args: {
    legs?: Array<OptionLeg>;
    queryStrike?: number;
    maxLoss: number;
    maxProfit: number;
    estMargin?: number;
}): { label: string; value: number } | null {
    const { legs, queryStrike, maxLoss, maxProfit, estMargin } = args;
    // If maxLoss is positive & there is no margin requirement, then there is no concept of a loss
    // If maxLoss is -Infinity & there is no margin requirement then there is nothing to compare to
    let baseNumber: number | undefined;
    if (maxLoss >= 0 || maxLoss === -Infinity) {
        if (!_.isNil(estMargin)) baseNumber = estMargin;
    } else {
        baseNumber = Math.abs(maxLoss);
    }
    if (!baseNumber) return null;
    let percent = 0;
    if (legs && queryStrike) {
        const payoff = getPayoff(legs, queryStrike);
        percent = (100 * payoff) / baseNumber;
    } else {
        percent = (100 * Math.abs(maxProfit)) / baseNumber;
    }
    const absPercent = Math.abs(percent);
    if (absPercent >= 1) {
        return { value: percent, label: `${Math.round(percent)}%` };
    } else if (absPercent < 1 && absPercent >= 0.1) {
        return { value: percent, label: `${roundTo(percent, 1)}%` };
    } else {
        return { value: percent, label: `< 0.1%` };
    }
}

export const getXyMinMax = (data: OptionChartData, optionStrategy: OptionStrategy, legs: Array<OptionLeg>) => {
    const xMin = data.minStrike;
    const xMax = data.maxStrike;
    const payoffAtXMin = Math.abs(getPayoff(legs, xMin));
    const payoffAtXMax = Math.abs(getPayoff(legs, xMax));
    let payOffMaxAbsValue = 0.5;
    if ([OptionStrategy.SHORT_PUT, OptionStrategy.LONG_PUT].includes(optionStrategy)) {
        payOffMaxAbsValue = Math.max(payoffAtXMin, payoffAtXMax, 0.5) * 1.1;
    } else {
        const maxLoss =
            Math.abs(data.maxLoss) == Infinity ? Math.max(payoffAtXMin, payoffAtXMax) : Math.abs(data.maxLoss);
        const maxProfit =
            Math.abs(data.maxProfit) == Infinity ? Math.max(payoffAtXMin, payoffAtXMax) : Math.abs(data.maxProfit);
        // 0.5 is just a placeholder value for when there is no data
        payOffMaxAbsValue = Math.max(maxLoss, maxProfit, 0.5) * 1.1;
    }
    const yMin = -payOffMaxAbsValue;
    const yMax = payOffMaxAbsValue;
    return { xMin, xMax, yMin, yMax };
};

export function getComputedPoints(args: {
    minStrike: number;
    maxStrike: number;
    legs: Array<OptionLeg>;
    strategy: OptionStrategy;
    lastAssetPrice: number;
    commissionValue: CommissionValue;
    dynamicExpiry: number;
    initialExpiry: number;
    dynamicVolatility: number;
}): OptionChartData {
    const { strategy, legs, lastAssetPrice, commissionValue, dynamicExpiry, initialExpiry, dynamicVolatility } = args;
    const optionsPlot = getPointsAtExp(args);
    optionsPlot.netCreditOrDebit = getNetCreditOrDebit(legs, commissionValue);
    optionsPlot.data = _.sortBy(optionsPlot.data, 'x');
    optionsPlot.xYMinMax = getXyMinMax(optionsPlot, strategy, legs);
    optionsPlot.estMargin = getEstMargin({ strategy, lastAssetPrice, legs });
    return optionsPlot;
}
export function getInitialPayoffByCommission(legs: OptionLeg[], commission: CommissionValue) {
    const numberOfTrades = legs.length;
    const roundTipValue = commission.roundTrip == true ? 2 : 1;
    const commissionPerContract = commission.perContract || 0;
    let numberOfContracts = 0;
    for (let i = 0; i < numberOfTrades; i++) {
        numberOfContracts += (legs[i].quantity?.contracts || NUM_CONTRACTS_UNIT) / 100;
    }
    const initialCommissionPayoff = commissionPerContract * numberOfContracts * roundTipValue;
    return initialCommissionPayoff;
}
// getDynamicOptionPortfolioValue calculates the option price using the dynamic IV and DTE
export function getDynamicOptionPortfolioValue(
    legs: Array<OptionLeg>,
    queryStrike: number,
    timeToExpiry: number,
    // impliedV: number,
    interestRate: number,
    dividendRate: number,
    dynamicVolatility: number
): number {
    let portfolioValue = 0;
    const averagedIV = calcAverageIV(legs);
    for (const leg of legs) {
        const position = getOptionBuyOrSell(leg) == 'buy' ? 1 : -1;
        const numContracts = getOptionContracts(leg);
        const impliedV = dynamicVolatility;
        const legUnitPrice = getTheoriticalOptionPrice(
            leg,
            queryStrike,
            timeToExpiry,
            impliedV,
            interestRate,
            dividendRate
        );
        portfolioValue += position * legUnitPrice * numContracts;
    }
    return portfolioValue;
}
export function getTheoriticalOptionPrice(
    leg: OptionLeg,
    queryStrike: number,
    timeToExpiry: number,
    impliedV: number,
    interestRate: number,
    dividendRate: number
): number {
    const optionType = getOptionCallOrPut(leg);
    const strikePrice = getOptionStrike(leg);
    const d1 =
        (Math.log(queryStrike / strikePrice) +
            (interestRate - dividendRate + 0.5 * Math.pow(impliedV, 2)) * (timeToExpiry / 365)) /
        (impliedV * Math.sqrt(timeToExpiry / 365));
    const d2 = d1 - impliedV * Math.sqrt(timeToExpiry / 365);
    const nd1 = normCDF(d1);
    const nd2 = normCDF(d2);
    const price =
        optionType == 'call'
            ? queryStrike * Math.exp((-dividendRate * timeToExpiry) / 365) * nd1 -
              strikePrice * Math.exp((-interestRate * timeToExpiry) / 365) * nd2
            : -queryStrike * Math.exp((-dividendRate * timeToExpiry) / 365) * normCDF(-d1) +
              strikePrice * Math.exp((-interestRate * timeToExpiry) / 365) * normCDF(-d2);

    return price;
}
export function normCDF(x: number): number {
    return 0.5 * (1 + erf(x / Math.sqrt(2)));
}
export function erf(x: number): number {
    // Constants
    const a1 = 0.254829592;
    const a2 = -0.284496736;
    const a3 = 1.421413741;
    const a4 = -1.453152027;
    const a5 = 1.061405429;
    const p = 0.3275911;

    // Save the sign of x
    const sign = x >= 0 ? 1 : -1;
    x = Math.abs(x);

    // A& approximation
    const t = 1.0 / (1.0 + p * x);
    const y = 1.0 - ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);

    return sign * y; // Apply the sign to the result
}

export function getEasternTimeAfterDays(daysToAdd: number): string {
    // Get current UTC time
    const utcNow = new Date();
    // Convert to Eastern Time (ET)
    const options = { timeZone: 'America/New_York' };
    const easternTime = new Intl.DateTimeFormat('en-US', options).format(utcNow);

    // Calculate the time offset in milliseconds
    // const offset = -5 * 60 * 60 * 1000; // EST offset
    const currentET = new Date(utcNow.getTime() + 0);

    // Add the specified number of days (including fractions)
    const addedTime = new Date(currentET.getTime() + daysToAdd * 24 * 60 * 60 * 1000);

    // Format the result
    const day = addedTime.toLocaleString('en-US', { weekday: 'short' });
    const month = addedTime.toLocaleString('en-US', { month: 'short' });
    const date = addedTime.getDate();
    const year = addedTime.getFullYear();
    const hours = addedTime.getHours();
    const minutes = addedTime.getMinutes();
    const ampm = hours >= 12 ? 'pm' : 'am';

    // Convert to 12-hour format
    const formattedHours = hours % 12 || 12;
    const formattedMinutes = minutes < 10 ? '0' + minutes : minutes;

    return `${day} ${month} ${date}${getOrdinalSuffix(date)} ${formattedHours}:${formattedMinutes}${ampm}`;
}

export function getOrdinalSuffix(date: number): string {
    const suffixes = ['th', 'st', 'nd', 'rd'];
    const value = date % 100;
    return suffixes[(value - 20) % 10] || suffixes[value] || suffixes[0];
}
export function calcAverageIV(optionLegs: OptionLeg[]) {
    let totalIV = 0;
    // const numberOfLegs = optionLegs.length
    const numberOfLegs = optionLegs.length;

    for (const leg of optionLegs) {
        const individualIV = getOptionIV(leg) || 0;
        totalIV += individualIV;
    }
    const averagedIV = totalIV / numberOfLegs;
    return averagedIV;
}
