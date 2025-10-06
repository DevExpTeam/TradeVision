// legTraitArray is parsed from raw string from the url, so it is not guaranteed to be valid
// Check if the leg trait array matches the option strategy requirements
// export function _checkLegTraitArray(
//     legTraitArray: Array<OptionLegTrait & { strike: number }>,
//     optionStrategy: OptionStrategy
// ): Array<OptionLegTrait> {
//     const legTraitToTestAgainstArray = OPTION_STRATEGY_TEMPLATE_MAP[optionStrategy];
//     if (legTraitArray.length !== legTraitToTestAgainstArray.length) {
//         throw new Error('checkLegTrait: Invalid leg trait array length');
//     }
//     for (let i = 0; i < legTraitArray.length; i++) {
//         const legTrait = legTraitArray[i];
//         const legTraitToTestAgainst = legTraitToTestAgainstArray[i];
//         if (legTrait.callOrPut !== legTraitToTestAgainst.callOrPut) {
//             throw new Error('checkLegTrait: Invalid call or put');
//         }
//         if (legTrait.buyOrSell !== legTraitToTestAgainst.buyOrSell) {
//             throw new Error('checkLegTrait: Invalid buy or sell');
//         }
//         if (legTrait.contractIncrement % legTraitToTestAgainst.contractIncrement != 0) {
//             throw new Error('checkLegTrait: Invalid contract increment');
//         }
//     }
//     return legTraitToTestAgainstArray;
// }

// if raw string legs are not provided, return the default leg trait array for the option strategy
// if raw string legs are provided, parse the raw string legs and check if the parsed leg array matches the option strategy requirements
// export function _parseLegTraitArray(rawAllLegsString: string, optionStrategy: OptionStrategy): Array<OptionLegTrait> {
//     try {
//         const parsedLegArray = rawAllLegsString.split('_').map(parseOptionLeg);
//         let increment = NUM_CONTRACTS_UNIT;

//         if (parsedLegArray.length == 3) {
//             const positionsCheck =
//                 parsedLegArray[0].buyOrSell == 'buy' &&
//                 parsedLegArray[1].buyOrSell == 'sell' &&
//                 parsedLegArray[2].buyOrSell == 'buy';
//             const positionsCheckTwo =
//                 parsedLegArray[0].buyOrSell == 'sell' &&
//                 parsedLegArray[1].buyOrSell == 'buy' &&
//                 parsedLegArray[2].buyOrSell == 'sell';
//             const ratioCheck =
//                 parsedLegArray[1].contracts / parsedLegArray[0].contracts == 2 &&
//                 parsedLegArray[1].contracts / parsedLegArray[2].contracts == 2;
//             increment =
//                 ratioCheck && (positionsCheck || positionsCheckTwo) ? NUM_CONTRACTS_UNIT * 2 : NUM_CONTRACTS_UNIT;
//         }
//         const parsedLegTraitArray = parsedLegArray.map((parsedLeg, index) => {
//             const { callOrPut, buyOrSell, contracts, strike } = parsedLeg;
//             const contractIncrement = parsedLegArray.length == 3 && index == 1 ? increment : NUM_CONTRACTS_UNIT;
//             return {
//                 callOrPut,
//                 buyOrSell,
//                 contractIncrement: contractIncrement,
//                 strike,
//                 contract: contracts
//             } as OptionLegTrait & {
//                 strike: number;
//                 contract: number;
//             };
//         });

//         // if option strategy is custom, return the parsed leg array
//         if (optionStrategy === OptionStrategy.CUSTOM) {
//             return parsedLegTraitArray;
//         }
//         // if option strategy is not custom, check if the parsed leg array matches the option strategy requirements
//         _checkLegTraitArray(parsedLegTraitArray, optionStrategy);
//         return parsedLegTraitArray;
//     } catch (error) {
//         throw new Error(`parseLegTrait: ${error}`);
//     }
// }

// export function _createLegTraitArray(
//     optionStrategy: OptionStrategy,
//     rawAllLegsString?: string
// ): Array<OptionLegTrait & { strike?: number; contract?: number }> {
//     if (!Object.values(OptionStrategy).includes(optionStrategy)) {
//         throw new Error('makeLegTrait: Invalid option strategy');
//     }
//     if (optionStrategy === OptionStrategy.CUSTOM) {
//         if (!_.isNil(rawAllLegsString)) {
//             return _parseLegTraitArray(rawAllLegsString, optionStrategy);
//         }
//         throw new Error('makeLegTrait: Problem leg trades for CUSTOM strategy');
//     }
//     // Not CUSTOM strategy
//     if (_.isNil(rawAllLegsString)) {
//         if (optionStrategy.includes('Butterfly'))
//             return OPTION_STRATEGY_TEMPLATE_MAP[optionStrategy].map((trait, index) => ({
//                 ...trait,
//                 contract: index == 1 ? NUM_CONTRACTS_UNIT * 2 : NUM_CONTRACTS_UNIT
//             }));
//         return OPTION_STRATEGY_TEMPLATE_MAP[optionStrategy];
//     }
//     return _parseLegTraitArray(rawAllLegsString, optionStrategy);
// }
