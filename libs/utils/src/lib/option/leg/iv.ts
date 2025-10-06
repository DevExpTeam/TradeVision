import { OptionLeg } from '@optionswatch/common';
import { cbnd, cnd } from '../../common';
import { getDTE, getPayoff } from './calculator';
import { getOptionCallOrPut, getOptionExpiration, getOptionStrike } from './base';

const MODEL_YEAR = 'Y1993';

export function getIv(arg: {
    optionType: 'P' | 'C';
    optionPrice: number;
    lastPrice: number;
    strike: number;
    yearsUntilExpiration: number;
    interestRate: number;
    americanOrEuropeanOptionType?: 'American' | 'European';
}) {
    const {
        optionType,
        americanOrEuropeanOptionType,
        optionPrice,
        lastPrice,
        strike,
        yearsUntilExpiration,
        interestRate
    } = arg;
    const americanOrEuropeanOptionTypeFinal = americanOrEuropeanOptionType ?? 'American';
    if (yearsUntilExpiration <= 0) return 0;
    const getPricePartial = (localVol: number) => {
        return (
            getPrice({
                optionType,
                lastPrice,
                strike,
                yearsUntilExpiration,
                interestRate,
                volatility: localVol / 100,
                dividendRate: void 0
            }) - optionPrice
        );
    };
    if (
        (americanOrEuropeanOptionTypeFinal === 'American' &&
            optionPrice < getIntrinsicValue(optionType, lastPrice, strike)) ||
        optionPrice <
            getPrice({
                optionType,
                lastPrice,
                strike,
                yearsUntilExpiration,
                interestRate,
                volatility: 0,
                dividendRate: void 0
            })
    )
        return NaN;
    const d = bisect(getPricePartial, 0, 2e3, 0.01, 30);
    return d / 100;
}

function bisect(
    functionToSolve: (x: number) => number,
    lowerBoundGuess: number,
    upperBoundGuess: number,
    tol: number,
    numIter: number
) {
    if (tol <= 0 || numIter < 1) throw Error();
    if (lowerBoundGuess > upperBoundGuess) throw Error('Left must be less than right');
    let o = 0;
    for (; o <= numIter; ) {
        o++;
        const i = (lowerBoundGuess + upperBoundGuess) / 2;
        if ((upperBoundGuess - lowerBoundGuess) / 2 < tol) return i;
        const a = functionToSolve(i),
            s = functionToSolve(lowerBoundGuess);
        Math.sign(s) === Math.sign(a) ? (lowerBoundGuess = i) : (upperBoundGuess = i);
    }
    return (lowerBoundGuess + upperBoundGuess) / 2;
}

function getIntrinsicValue(optionType: 'P' | 'C', lastPrice: number, strike: number) {
    return optionType === 'C' ? Math.max(lastPrice - strike, 0) : Math.max(strike - lastPrice, 0);
}

function getTheoreticalProfitOrLossForLeg(args: {
    lastPrice: number;
    volatility: number;
    interestRate: number;
    percentOfTimeToExp: number;
    leg: OptionLeg;
    americanOrEuropeanOptionType: string;
}) {
    const { lastPrice, volatility, interestRate, percentOfTimeToExp, leg, americanOrEuropeanOptionType } = args;
    const strike = getOptionStrike(leg);
    const optionType = getOptionCallOrPut(leg);
    const daysUntilExpiration = getDTE(getOptionExpiration(leg)) * percentOfTimeToExp;
    return getTheoreticalOptionPrice({
        lastPrice,
        strike,
        optionType: optionType === 'call' ? 'C' : 'P',
        americanOrEuropeanOptionType,
        daysUntilExpiration,
        volatility,
        interestRate
    });
}

export function getTheoreticalProfitOrLossForOrder(args: {
    lastPrice: number;
    volatility: number;
    interestRate: number;
    percentOfTimeToExp: number;
    legs: Array<OptionLeg>;
    americanOrEuropeanOptionType: string;
}) {
    const { lastPrice, volatility, interestRate, percentOfTimeToExp, legs, americanOrEuropeanOptionType } = args;
    if (args.percentOfTimeToExp == 0) {
        return getPayoff(legs, lastPrice);
    }
    let finalPnl = 0;
    for (const leg of legs) {
        finalPnl += getTheoreticalProfitOrLossForLeg({
            lastPrice,
            volatility,
            interestRate,
            percentOfTimeToExp,
            leg,
            americanOrEuropeanOptionType
        });
    }
    return finalPnl;
}

function getTheoreticalOptionPrice(args: {
    lastPrice: number;
    strike: number;
    optionType: 'P' | 'C';
    americanOrEuropeanOptionType: string;
    daysUntilExpiration: number;
    volatility: number;
    interestRate: number;
}) {
    const {
        lastPrice,
        strike,
        optionType,
        americanOrEuropeanOptionType,
        daysUntilExpiration,
        volatility,
        interestRate
    } = args;
    if (daysUntilExpiration <= 0 || (lastPrice === 0 && americanOrEuropeanOptionType === 'American'))
        return getIntrinsicValue(optionType, lastPrice, strike);
    const estimatedOptionPrice = getPrice({
        optionType,
        lastPrice,
        strike,
        yearsUntilExpiration: Math.max(daysUntilExpiration / 365, 0),
        interestRate,
        volatility,
        dividendRate: void 0
    });
    return Number.isNaN(estimatedOptionPrice) ? 0 : estimatedOptionPrice;
}

function getPrice(args: {
    optionType: 'P' | 'C';
    lastPrice: number;
    strike: number;
    yearsUntilExpiration: number;
    interestRate: number;
    volatility: number;
    dividendRate?: number;
}) {
    const { optionType, lastPrice, strike, yearsUntilExpiration, interestRate, volatility } = args;
    let { dividendRate } = args;
    null != dividendRate || (dividendRate = 1e-8);
    const netDividendRate = interestRate - dividendRate;
    return optionType === 'C'
        ? C(lastPrice, strike, yearsUntilExpiration, interestRate, netDividendRate, volatility)
        : C(strike, lastPrice, yearsUntilExpiration, interestRate - netDividendRate, -netDividendRate, volatility);
}

function C(
    lastPrice: number,
    strike: number,
    yearsUntilExpiration: number,
    interestRate: number,
    dividendRate: number,
    volatility: number
) {
    if (volatility <= 0.005) return Math.max(0, lastPrice - strike);
    const variance = volatility ** 2,
        gamma =
            0.5 -
            dividendRate / variance +
            Math.sqrt((dividendRate / variance - 0.5) ** 2 + 2 * (interestRate / variance)),
        strikeGamma = (gamma / (gamma - 1)) * strike,
        strikeMod = Math.max(strike, (interestRate / (interestRate - dividendRate)) * strike),
        h = X(yearsUntilExpiration, dividendRate, strike, volatility, strikeGamma, strikeMod),
        f = alpha(h, strike, gamma);
    if (lastPrice >= h) return lastPrice - strike;
    if (MODEL_YEAR === 'Y1993') {
        let i = 0;
        return (
            0 !== f &&
                (i =
                    f * lastPrice ** gamma -
                    f * phi(lastPrice, yearsUntilExpiration, gamma, h, h, interestRate, dividendRate, volatility)),
            i +
                phi(lastPrice, yearsUntilExpiration, 1, h, h, interestRate, dividendRate, volatility) -
                phi(lastPrice, yearsUntilExpiration, 1, strike, h, interestRate, dividendRate, volatility) -
                strike * phi(lastPrice, yearsUntilExpiration, 0, h, h, interestRate, dividendRate, volatility) +
                strike * phi(lastPrice, yearsUntilExpiration, 0, strike, h, interestRate, dividendRate, volatility)
        );
    }
    const hh = 0.5 * (Math.sqrt(5) - 1) * yearsUntilExpiration,
        p = X(yearsUntilExpiration - hh, dividendRate, strike, volatility, strikeGamma, strikeMod),
        m = alpha(p, strike, gamma);
    return (
        f * lastPrice ** gamma -
        f * phi(lastPrice, hh, gamma, h, h, interestRate, dividendRate, volatility) +
        phi(lastPrice, hh, 1, h, h, interestRate, dividendRate, volatility) -
        phi(lastPrice, hh, 1, p, h, interestRate, dividendRate, volatility) -
        strike * phi(lastPrice, hh, 0, h, h, interestRate, dividendRate, volatility) +
        strike * phi(lastPrice, hh, 0, p, h, interestRate, dividendRate, volatility) +
        m * phi(lastPrice, hh, gamma, p, h, interestRate, dividendRate, volatility) -
        m * psi(lastPrice, yearsUntilExpiration, gamma, p, h, p, hh, interestRate, dividendRate, volatility) +
        psi(lastPrice, yearsUntilExpiration, 1, p, h, p, hh, interestRate, dividendRate, volatility) -
        psi(lastPrice, yearsUntilExpiration, 1, strike, h, p, hh, interestRate, dividendRate, volatility) -
        strike * psi(lastPrice, yearsUntilExpiration, 0, p, h, p, hh, interestRate, dividendRate, volatility) +
        strike * psi(lastPrice, yearsUntilExpiration, 0, strike, h, p, hh, interestRate, dividendRate, volatility)
    );
}
function X(
    yearsUntilExpiration: number,
    dividendRate: number,
    strike: number,
    volatility: number,
    strikeGamma: number,
    strikeMod: number
) {
    const a = H(yearsUntilExpiration, dividendRate, volatility, strike, strikeGamma, strikeMod);
    return strikeMod + (strikeGamma - strikeMod) * (1 - Math.exp(a));
}

function H(
    yearsUntilExpiration: number,
    netDividendRate: number,
    volatility: number,
    strike: number,
    strikeGamma: number,
    strikeMod: number
) {
    return MODEL_YEAR === 'Y1993'
        ? -(netDividendRate * yearsUntilExpiration + 2 * volatility * Math.sqrt(yearsUntilExpiration)) *
              (strikeMod / (strikeGamma - strikeMod))
        : -(netDividendRate * yearsUntilExpiration + 2 * volatility * Math.sqrt(yearsUntilExpiration)) *
              (strike ** 2 / ((strikeGamma - strikeMod) * strikeMod));
}

// h, strike, gamma
function alpha(h: number, strike: number, gamma: number) {
    return (h - strike) * h ** -gamma;
}

function phi(
    lastPrice: number,
    yearsUntilExpiration: number,
    gamma: number,
    h: number,
    triggerPrice: number,
    interestRate: number,
    netDividendRate: number,
    volatility: number
) {
    const l = lambda(interestRate, gamma, netDividendRate, volatility),
        u = kappa(netDividendRate, volatility, gamma),
        d = (netDividendRate + (gamma - 0.5) * volatility ** 2) * yearsUntilExpiration,
        f = volatility * Math.sqrt(yearsUntilExpiration),
        p = cnd(-(Math.log(lastPrice / h) + d) / f),
        m = cnd(-(Math.log(triggerPrice ** 2 / (lastPrice * h)) + d) / f);
    let hh = (triggerPrice / lastPrice) ** u;
    return 0 === m && (hh = 0), Math.exp(l * yearsUntilExpiration) * lastPrice ** gamma * (p - hh * m);
}

function psi(
    lastPrice: number,
    t2: number,
    gamma: number,
    h: number,
    i2: number,
    i1: number,
    t1: number,
    interestRate: number,
    netDividendRate: number,
    volatility: number
) {
    const d = lambda(interestRate, gamma, netDividendRate, volatility),
        f = kappa(netDividendRate, volatility, gamma),
        hh = volatility * Math.sqrt(t1),
        p = volatility * Math.sqrt(t2),
        m = netDividendRate + (gamma - 0.5) * volatility ** 2,
        g = m * t1,
        y = m * t2,
        w = Math.sqrt(t1 / t2),
        k = cbnd(-(Math.log(lastPrice / i1) + g) / hh, -(Math.log(lastPrice / h) + y) / p, w),
        x = cbnd(-(Math.log(i2 ** 2 / (lastPrice * i1)) + g) / hh, -(Math.log(i2 ** 2 / (lastPrice * h)) + y) / p, w),
        S = cbnd(-(Math.log(lastPrice / i1) - g) / hh, -(Math.log(i1 ** 2 / (lastPrice * h)) + y) / p, -w),
        E = cbnd(
            -(Math.log(i2 ** 2 / (lastPrice * i1)) - g) / hh,
            -(Math.log((lastPrice * i1 ** 2) / (h * i2 ** 2)) + y) / p,
            -w
        );
    let v = (i2 / lastPrice) ** f;
    let _ = (i1 / lastPrice) ** f;
    let b = (i1 / i2) ** f;

    return (
        0 == x && (v = 0),
        0 == S && (_ = 0),
        0 == E && (b = 0),
        Math.exp(d * t2) * lastPrice ** gamma * (k - v * x - _ * S + b * E)
    );
}

function lambda(interestRate: number, gamma: number, netDividendRate: number, volatility: number) {
    return -interestRate + gamma * netDividendRate + 0.5 * gamma * (gamma - 1) * volatility ** 2;
}

function kappa(netDividendRate: number, volatility: number, gamma: number) {
    return (2 * netDividendRate) / volatility ** 2 + (2 * gamma - 1);
}
