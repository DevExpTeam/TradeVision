import {
    LegBase,
    OptionLeg,
    OptionLegDetails,
    OptionLegDetailsMap,
    OptionStrategy,
    OptionStrategyMap,
    RawLeg
} from '@optionswatch/common';
import isNil from 'lodash/isNil';
import { getDTE } from './calculator';
import { getGreeks } from './greeks';
import { getIv } from './iv';

// export function checkValidOption(option: OptionLegDetails) {
//     if (isNil(option.bidPrice) || isNil(option.askPrice)) {
//         return null;
//     }
//     return option;
// }

// export function parseOptionLeg(rawLegString: string) {
//     const OPTION_LEG_TRAIT_REGEX = /^([0-9.]+)([PC])([BS])([0-9]+)?$/;
//     const groups = rawLegString.match(OPTION_LEG_TRAIT_REGEX);
//     if (isNil(groups)) {
//         throw new Error('parseOptionLeg: Invalid raw leg string');
//     }
//     const strike = parseFloat(groups[1]);
//     const callOrPutLetter = groups[2];
//     const buyOrSellLetter = groups[3];
//     if (!['P', 'C'].includes(callOrPutLetter)) {
//         throw new Error('parseLeg: Call or Put has to be C or P');
//     }
//     if (!['B', 'S'].includes(buyOrSellLetter)) {
//         throw new Error('parseLeg: Buy or Sell has to be B or S');
//     }
//     const callOrPut = callOrPutLetter === 'C' ? 'call' : ('put' as 'call' | 'put');
//     const buyOrSell = buyOrSellLetter === 'B' ? 'buy' : ('sell' as 'buy' | 'sell');
//     const contracts = groups[4] ? parseInt(groups[4]) * NUM_CONTRACTS_UNIT : NUM_CONTRACTS_UNIT;
//     return { strike, callOrPut, buyOrSell, contracts };
// }

const OPTION_LEG_TRAIT_REGEX = /^([0-9.]+)([PC])([BS])([0-9]+)?$/;

export function optionLegsToURLString(legs: RawLeg[]): string {
    return legs.map((leg) => leg.strike + leg.clp + leg.action + leg.quantity).join('_');
}

export function URLStringToOptionLegs(urlString: string): RawLeg[] {
    const split = urlString.split('_');
    return split.map((leg) => {
        const groups = leg.match(OPTION_LEG_TRAIT_REGEX);
        if (!groups) {
            throw new Error('Invalid leg string');
        }
        const [, strike, clp, action, quantity] = groups;
        return {
            strike: parseFloat(strike),
            clp: clp as 'C' | 'P',
            action: action as 'B' | 'S',
            quantity: parseInt(quantity),
            initialQuantity: 1
        };
    });
}

export function getOptionPrice(optionLeg: OptionLeg): number | null {
    const details = optionLeg.quantity?.details;
    const askPrice = details?.askPrice;
    const bidPrice = details?.bidPrice;
    if (isNil(askPrice) || isNil(bidPrice)) return null;
    if (!details) return null;
    return (askPrice + bidPrice) / 2;
}

export function getOptionTicker(optionLeg: OptionLeg): string {
    const ticker = optionLeg.quantity?.details?.ticker;
    if (isNil(ticker)) throw new Error('getOptionTicker: ticker is null');
    return ticker;
}

export const getOptionBasis = (optionLeg: OptionLeg, lastAssetPrice: number) => {
    const isCall = getOptionCallOrPut(optionLeg) == 'call';
    const strike = getOptionStrike(optionLeg);
    return isCall ? lastAssetPrice - strike : strike - lastAssetPrice;
};

export function getOptionStrike(optionLeg: OptionLeg): number {
    const strike = optionLeg.quantity?.strike;
    if (isNil(strike)) throw new Error('getOptionStrike: strike is null');
    return strike;
}

export function getOptionContracts(optionLeg: OptionLeg): number {
    const contracts = optionLeg.quantity?.contracts;
    if (isNil(contracts)) throw new Error('getOptionContracts: contracts is null');
    return contracts;
}

export function getOptionIV(optionLeg: OptionLeg): number | undefined {
    return optionLeg.quantity?.details?.iv;
}

// export function getOptionContractMultiple(optionLeg: OptionLeg): number {
//     const contractMultiple = optionLeg.trait?.contractIncrement;
//     if (isNil(contractMultiple)) return 1;
//     return Math.round(contractMultiple / NUM_CONTRACTS_UNIT);
// }

// export function getOptionStrategyDetails(leg: OptionLeg) {
//     return [getOptionPrice(leg) ?? 0, getOptionStrike(leg), getOptionContractMultiple(leg)];
// }

export function getOptionDetails(optionLeg: OptionLeg) {
    const details = optionLeg.quantity?.details;
    if (isNil(details)) throw new Error('getOptionDetails: details is null');
    return details;
}

export function getOptionCallOrPut(optionLeg: OptionLeg): 'call' | 'put' {
    const callOrPut = optionLeg.trait?.callOrPut;
    if (isNil(callOrPut)) throw new Error('getOptionCallOrPut: callOrPut is null');
    return callOrPut;
}

export function getOptionExpiration(optionLeg: OptionLeg): string {
    const expiration = optionLeg.quantity?.details?.expirDate;
    if (isNil(expiration)) {
        throw new Error(`getOptionExpiration: expiration is null. OPTION LEG: ${JSON.stringify(optionLeg)}`);
    }
    return expiration;
}

export function getOptionBuyOrSell(optionLeg: OptionLeg): 'buy' | 'sell' {
    const buyOrSell = optionLeg.trait?.buyOrSell;
    if (isNil(buyOrSell)) throw new Error('getOptionBuyOrSell: buyOrSell is null');
    return buyOrSell;
}

export function populateSingleIvGreek(args: { record: OptionLegDetails; interestRate: number; lastPrice: number }) {
    const { lastPrice, record, interestRate } = args;
    const optionType = record.contractType;
    const yte = getDTE(record.expirDate) / 365;
    const iv = record.iv
        ? record.iv
        : getIv({
              optionType,
              optionPrice: ((record.bidPrice ?? 0) + (record.askPrice ?? 0)) / 2,
              lastPrice,
              strike: record.strike,
              yearsUntilExpiration: yte,
              interestRate
          });
    if (!isNil(record.gamma) && !isNil(record.delta)) {
        return { ...record, iv };
    }
    let greeks = {};
    if (iv > 0) {
        const { delta, gamma, theta, vega, rho } = getGreeks({
            optionType,
            lastPrice,
            strike: record.strike,
            yearsUntilExpiration: yte,
            interestRate,
            volatility: iv
        });
        greeks = { delta, gamma, theta, vega, rho };
    }
    return { ...record, iv, ...greeks };
}

export function populateGreek(args: { map: OptionLegDetailsMap; interestRate: number; lastPrice: number }) {
    const { lastPrice, map, interestRate } = args;
    const result: OptionLegDetailsMap = {};
    for (const [k, record] of Object.entries(map)) {
        result[k] = populateSingleIvGreek({ record, interestRate, lastPrice });
    }
    return result;
}

/**
 *  Checks if the quantity ratios are equal between the strategy and legs
 *  eg a butterfly spread has a ratio of 1:2:1; most others are 1:1:1
 */
function quantityRatiosAreEqual(legs: RawLeg[], trait: LegBase[]) {
    const ratio = legs[0].quantity / trait[0].initialQuantity;
    for (let i = 0; i < trait.length; i++) {
        if (legs[i].quantity / trait[i].initialQuantity != ratio) {
            return false;
        }
    }
    return true;
}

/**
 *  Calculates if a strategy can be formed from the given legs
 */
export function getStrategyFromLegs(legs: RawLeg[]): { name: OptionStrategy; base: LegBase[] } {
    const sortedLegs = legs.toSorted((a, b) => a.strike - b.strike);

    const strategy = Object.entries(OptionStrategyMap).find(([, strategy]) => {
        if (legs.length != strategy.length) return false;

        // these could potentially be the same strategy
        if (quantityRatiosAreEqual(legs, strategy)) {
            // check if the other traits are the same
            for (let i = 0; i < strategy.length; i++) {
                if (strategy[i].clp != legs[i].clp || strategy[i].action != legs[i].action) {
                    return false;
                }
            }
            return true;
        }
    });

    if (strategy) return { name: strategy[0] as OptionStrategy, base: strategy[1] };
    return { name: OptionStrategy.CUSTOM, base: [] };
}

// /**
//  *  Checks if the quantity ratios are equal between the strategy and legs
//  *  eg a butterfly spread has a ratio of 1:2:1; most others are 1:1:1
//  */
// function quantityRatiosAreEqual(legs: OptionLeg[], trait: OptionLegTrait[]) {
//     const ratio = getOptionContracts(legs[0]) / trait[0].contractIncrement;
//     for (let i = 0; i < trait.length; i++) {
//         if (getOptionContracts(legs[i]) / trait[i].contractIncrement != ratio) {
//             return false;
//         }
//     }
//     return true;
// }

// /**
//  *  Calculates if a strategy can be formed from the given legs
//  */
// export function getStrategyFromLegs(legs: OptionLeg[]): OptionStrategy {
//     const sortedLegs = legs.toSorted((a, b) => a.quantity!.strike - b.quantity!.strike);
//     const traits = sortedLegs.map((leg) => leg.trait);

//     const strategy = Object.entries(OPTION_STRATEGY_TEMPLATE_MAP).find(([strategyName, strategyTraits]) => {
//         if (legs.length == strategyTraits.length) {
//             // these could potentially be the same strategy
//             if (quantityRatiosAreEqual(legs, strategyTraits)) {
//                 // check if the other traits are the same
//                 for (let i = 0; i < strategyTraits.length; i++) {
//                     const strategyTrait = strategyTraits[i];
//                     const trait = traits[i]!;
//                     if (trait.callOrPut != strategyTrait.callOrPut || trait.buyOrSell != strategyTrait.buyOrSell) {
//                         return false;
//                     }
//                 }
//                 return true;
//             }
//         }
//         return false;
//     });

//     if (strategy) return strategy[0] as OptionStrategy;
//     return OptionStrategy.CUSTOM;
// }

// /**
//  *  Creates a URL string from the given legs.
//  */
// export function getRawTradesString(legs: OptionLeg[]) {
//     return legs
//         .map((leg) => {
//             if (!leg.quantity || !leg.trait) throw new Error('missing quantity or trait in leg');

//             const callPutChar = leg.trait.callOrPut[0].toUpperCase();
//             const buySellChar = leg.trait.buyOrSell[0].toUpperCase();
//             const quantity = leg.quantity.contracts / NUM_CONTRACTS_UNIT;

//             return `${leg.quantity.strike}${callPutChar}${buySellChar}${quantity}`;
//         })
//         .join('_');
// }
