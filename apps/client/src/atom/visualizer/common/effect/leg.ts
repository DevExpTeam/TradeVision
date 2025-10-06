import { OptionLegDetailsMap, OptionStrategy, RawLeg } from '@optionswatch/common';
import { createOptionLegs, findClosestNumber, getStrategyFromLegs, unixS } from '@optionswatch/utils';
import { atom } from 'jotai';
import { atomEffect } from 'jotai-effect';
import { selectAtom } from 'jotai/utils';
import {
    assumedOptionExpirationsAtom,
    expirationDatesAtom,
    initialOptionLegsAtom,
    optionLegsAtom,
    optionStrategyAtom,
    rawLegsAtom,
    realtimePriceAtom,
    selectedOptionAtom,
    selectedOptionQAtom,
    strikesAtom,
    tickerAtom
} from '../../shared';

/**
 *   Updates when new option chain data is loaded, either due to ticker or expiration change.
 *   we don't care about the value, we just need to trigger the effect
 */
export const legsNeedInitAtom = selectAtom(selectedOptionQAtom, (q, prev) => {
    if (!q.data || !q.data.result) {
        return prev;
    }
    const contract = Object.values(q.data.result.calls)[0];
    return `${contract.ticker}${contract.expirDate}`;
});

function initialLegsAreValid(initialLegs: RawLeg[], calls: OptionLegDetailsMap) {
    const strikes = Object.keys(calls);

    for (const leg of initialLegs) {
        if (strikes.includes(leg.strike.toFixed(2))) continue;
        return false;
    }
    return true;
}

const prevTickerAtom = atom<string | null>(null);

/**
 *  Initalizes the option legs with the correct strikes/action.
 *  runs when we get a new options chain (with a new ticker or expiration date)
 */
const initLegsEAtom = atomEffect((get, set) => {
    get(legsNeedInitAtom);
    const initialLegs = get(initialOptionLegsAtom);

    const rawLegs = get.peek(rawLegsAtom);
    const ticker = get.peek(tickerAtom);
    const lastPrice = get.peek(realtimePriceAtom);
    const chain = get.peek(selectedOptionAtom);
    if (!chain || !chain || !lastPrice) {
        get(selectedOptionAtom);
        get(realtimePriceAtom);
        return;
    }
    const { calls, puts } = chain;

    if (initialLegs && initialLegsAreValid(initialLegs, calls)) {
        set(rawLegsAtom, initialLegs);
    } else if (!rawLegs || ticker != get.peek(prevTickerAtom)) {
        // if no option legs or a new ticker, we need to reinitialize the legs
        if (get.peek(optionStrategyAtom) == OptionStrategy.CUSTOM) {
            set(optionStrategyAtom, OptionStrategy.BULL_PUT_SPREAD);
        }
        set(rawLegsAtom, createOptionLegs(get.peek(optionStrategyAtom), calls, puts, lastPrice));
    } else {
        // only the expiration has changed, so we need to update/validate the strikes
        const newRawLegs = rawLegs.map((leg) => ({
            ...leg,
            strike: findClosestNumber(get.peek(strikesAtom)!, leg.strike)
        }));
        set(rawLegsAtom, newRawLegs);
    }
    set(initialOptionLegsAtom, undefined);
    set(prevTickerAtom, ticker);
});

/**
 *   Converts RawLeg[] into OptionLeg[], and sets the strategy
 *   converting to OptionLeg[] is temporary, and we should only use RawLeg[] in the future (renamed to something nicer)
 */
const legUpdateEAtom = atomEffect((get, set) => {
    const rawLegs = get(rawLegsAtom);
    if (!rawLegs) return;
    const chain = get.peek(selectedOptionAtom);
    if (!chain) {
        get(selectedOptionAtom);
        return;
    }

    const { name, base } = getStrategyFromLegs(rawLegs);
    set(optionStrategyAtom, name);

    const { puts, calls } = chain;
    set(
        optionLegsAtom,
        rawLegs.map((leg, idx) => {
            return {
                trait: {
                    callOrPut: leg.clp == 'C' ? 'call' : ('put' as 'call' | 'put'),
                    buyOrSell: leg.action == 'B' ? 'buy' : ('sell' as 'buy' | 'sell'),
                    contractIncrement: (base[idx]?.initialQuantity || 1) * 100 // default to 1 if not found (ie custom strategy)
                },
                quantity: {
                    strike: leg.strike,
                    contracts: leg.quantity * 100,
                    details: leg.clp == 'C' ? calls[leg.strike.toFixed(2)] : puts[leg.strike.toFixed(2)]
                }
            };
        })
    );
});

export const legsAggEAtom = atomEffect((get) => {
    get(initLegsEAtom);
    get(legUpdateEAtom);
    get(updateAssumedOptionExpirationsAtom);
});

/**
 *   Should shave off a few hundred ms from option chart load times
 *
 *   At the moment, the pattern for loading a new options chain is:
 *       1. get all expirations for the ticker
 *       2. get the options chain for one of these expirations (based on index)
 *
 *   Thats two steps, and we know that almost always the previous ticker's expirations will be the same or at least overlap with the new ticker
 *
 */

export const updateAssumedOptionExpirationsAtom = atomEffect((get, set) => {
    const expirations = get(expirationDatesAtom);
    if (!expirations || expirations.length < 10) return;

    const unixExpirations = expirations.map((exp) => unixS(exp));

    const intervalMap = new Map<number, number>();
    for (let i = 1; i < 10; i++) {
        const interval = (unixExpirations[i] - unixExpirations[i - 1]) / 86_400;
        intervalMap.set(interval, (intervalMap.get(interval) || 0) + 1);
    }

    const mostCommonInterval = [...intervalMap.entries()].reduce((a, b) => (b[1] > a[1] ? b : a))[0];

    // this isnt weeklies
    if (mostCommonInterval != 7) return;

    set(assumedOptionExpirationsAtom, expirations);
});
