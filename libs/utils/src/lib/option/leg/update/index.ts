import { OptionLegDetailsMap, OptionStrategy, OptionStrategyMap, RawLeg } from '@optionswatch/common';
import { getInitialStrikeValues } from './strike';

export * from './strike';

/**
 *   Creates option legs based on the strategy, option chain data, and last price.
 */
export function createOptionLegs(
    optionStrategy: OptionStrategy,
    calls: OptionLegDetailsMap,
    puts: OptionLegDetailsMap,
    lastPrice: number
): RawLeg[] {
    const strikes = Object.keys(calls).map(Number);
    const base = OptionStrategyMap[optionStrategy];
    const legStrikes = getInitialStrikeValues({ lastPrice, numTrades: base.length, strikes });

    return base.map((baseLeg, idx) => {
        const contractList = baseLeg.clp == 'C' ? calls : puts;
        const details = contractList[legStrikes[idx].toFixed(2)];
        const strike = details.strike;
        return {
            strike,
            clp: baseLeg.clp,
            action: baseLeg.action,
            quantity: baseLeg.initialQuantity,
            initialQuantity: baseLeg.initialQuantity
        };
    });
}
