import { GexKeyPoints } from '@optionswatch/common';
import Redis from 'ioredis';
import { argMax, getNowEpoch } from '../common';
import { PolygonOptionsApi } from './api/polygon';
import { getClosestStrike, getDTE } from './leg';

const OI_THRESHOLD = 10000;

const getRelevantOptionChains = async (args: { ticker: string; redis: Redis; envConfig: { [key: string]: any } }) => {
    const { ticker, redis, envConfig } = args;
    const api = new PolygonOptionsApi(redis, true, envConfig);

    const expirationDates = await api.getExpirationDates(ticker);
    // return await Promise.all(expirationDates.map(x => api.getChain(ticker, x)));
    const relevantExpDates = expirationDates.filter((x) => getDTE(x) <= 90);
    const relevantChainList = await Promise.all(relevantExpDates.map((x) => api.getChain(ticker, x)));
    return relevantChainList.flat();
};

const numTicksRange = 15;
export const getMaxOIGexKeyPoints = async (args: {
    ticker: string;
    underlyingPrice: number;
    redis: Redis;
    envConfig: { [key: string]: any };
}): Promise<GexKeyPoints> => {
    const { ticker, underlyingPrice, redis, envConfig } = args;
    const optionChainList = await getRelevantOptionChains({ ticker, redis, envConfig });
    const updatedAt = getNowEpoch();

    const strikeSet = new Set<number>();
    const putOiSum = {};
    const callOiSum = {};
    let optionChainValid = false;
    for (const chain of optionChainList) {
        const strike = chain.strike;
        strikeSet.add(strike);
        const oi = chain?.openInterest ?? 0;
        if (chain?.openInterest) optionChainValid = true;
        if (chain.contractType === 'P') {
            putOiSum[strike] = (putOiSum[strike] ?? 0) + oi;
        } else {
            callOiSum[strike] = (callOiSum[strike] ?? 0) + oi;
        }
    }
    if (!optionChainValid) return { updatedAt };
    const strikeArr = Array.from(strikeSet).sort();
    const { index: underlyingIndex } = getClosestStrike({ query: underlyingPrice, allAvailableStrikes: strikeArr });

    const putStrikes = strikeArr.slice(Math.max(0, underlyingIndex - numTicksRange - 1), underlyingIndex + 5);
    const callStrikes = strikeArr.slice(
        underlyingIndex - 5,
        Math.min(underlyingIndex + numTicksRange + 1, strikeArr.length + 1)
    );
    const putWall = putStrikes[argMax(putStrikes.map((x) => putOiSum[x] ?? 0))];
    const putWallOi = putOiSum[putWall];
    const callWall = callStrikes[argMax(callStrikes.map((x) => callOiSum[x] ?? 0))];
    const callWallOi = callOiSum[callWall];
    // console.log('PUTS', JSON.stringify(putOiSum, null, 2))
    // console.log('CALL MAP', JSON.stringify(callOiSum, null, 2))
    // console.log('CALL OIS', callStrikes.map((x) => callOiSum[x] ?? 0))
    // console.log('CALL STRIKES', callStrikes)

    return {
        putWall: putWallOi > OI_THRESHOLD ? putWall : undefined,
        callWall: callWallOi > OI_THRESHOLD ? callWall : undefined,
        updatedAt
    };
};

// type OptionDetailsSlim = { strike: number; iv: number; yearsUntilExpiration: number; oi: number };
// const getGex = (args: {
//   level: number;
//   callsOrPuts: Array<OptionDetailsSlim>;
//   optionType: 'C' | 'P';
//   interestRate: number;
//   underlyingPrice: number;
// }): number => {
//   const { level, callsOrPuts, optionType, interestRate, underlyingPrice } = args;
//   let totalGex = 0;
//   for (const { strike, iv, yearsUntilExpiration, oi } of callsOrPuts) {
//     const { gamma } = getGreeks({
//       optionType,
//       lastPrice: level,
//       strike,
//       yearsUntilExpiration,
//       interestRate,
//       volatility: iv
//     });
//     const gex = gamma * oi * 100 * underlyingPrice * underlyingPrice * 0.01;
//     totalGex += gex;
//   }
//   return totalGex / 10 ** 9;
// };

// export const computeGexKeyPoints = (args: {
//   optionChainList: Array<OptionLegDetails>;
//   underlyingPrice: number;
//   interestRate: number;
// }): GexKeyPoints => {
//   const { optionChainList, underlyingPrice, interestRate } = args;
//   const [lower, upper] = [underlyingPrice * 0.8, underlyingPrice * 1.2];
//   const levels = range(lower, upper + 0.5, 0.5);

//   const calls: Array<OptionDetailsSlim> = [];
//   const puts: Array<OptionDetailsSlim> = [];
//   for (const optionDetails of optionChainList) {
//     const strike = optionDetails.strike;
//     const oi = optionDetails?.openInterest ?? 0;
//     if (strike < lower || strike > upper || oi === 0) {
//       continue;
//     }
//     const rawIv = optionDetails?.iv;
//     const optionType = optionDetails.contractType;
//     const optionPrice = ((optionDetails?.askPrice ?? 0) + (optionDetails?.bidPrice ?? 0)) / 2;
//     const yearsUntilExpiration = getDTE(optionDetails.expirDate) / 365;
//     const iv =
//       rawIv ??
//       getIv({ optionType, optionPrice, lastPrice: underlyingPrice, strike, yearsUntilExpiration, interestRate });
//     if (iv > 0) {
//       if (optionType === 'C') {
//         calls.push({ strike, iv, yearsUntilExpiration, oi });
//       } else {
//         puts.push({ strike, iv, yearsUntilExpiration, oi });
//       }
//     }
//   }
//   const netGamma: Array<number> = [];
//   const putGamma: Array<number> = [];
//   const callGamma: Array<number> = [];
//   for (const level of levels) {
//     const callGex = getGex({ level, callsOrPuts: calls, optionType: 'C', interestRate, underlyingPrice });
//     const putGex = getGex({ level, callsOrPuts: puts, optionType: 'P', interestRate, underlyingPrice });
//     callGamma.push(callGex);
//     putGamma.push(putGex);
//     netGamma.push(callGex - putGex);
//   }
//   const flipPoint = roundTo(zeroCross({ totalGamma: netGamma, levels }), 1);
//   const callWall = roundTo(levels[argmax(callGamma)], 1);
//   const putWall = roundTo(levels[argmax(putGamma)], 1);
//   const absGamma = roundTo(levels[argmax(netGamma, true)], 1);
//   return { putWall, flipPoint, callWall, absGamma };
// };

// export const getGexKeyPoints = async (args: {
//   ticker: string;
//   underlyingPrice: number;
//   interestRate: number;
//   redis: Redis;
//   envConfig: { [key: string]: any };
// }): Promise<GexKeyPoints> => {
//   const { ticker, underlyingPrice, interestRate, redis, envConfig } = args;
//   const optionChainList = await getRelevantOptionChains({ ticker, redis, envConfig });
//   return computeGexKeyPoints({ optionChainList, underlyingPrice, interestRate });
// };
