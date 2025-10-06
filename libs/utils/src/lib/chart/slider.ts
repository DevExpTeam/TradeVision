import _ from 'lodash';
import { LOW_OPTION_OI_THRESHOLD, WIDE_BID_ASK_SPREAD_PERCENT_THRESHOLD } from '@optionswatch/common';
import { getOptionDetails } from '../option';
import { OptionLeg, OptionLegDetailsMap } from '@optionswatch/common';
import { NA_VALUE } from '@optionswatch/common';

export const isOptionLowVol = (leg: OptionLeg) => {
    const vol = getOptionDetails(leg).volume;
    if (_.isNil(vol)) return NA_VALUE;
    if (vol <= LOW_OPTION_OI_THRESHOLD) {
        return `${vol}`;
    }
    return undefined;
};

export const isOptionLowOI = (leg: OptionLeg): string | undefined => {
    const oi = getOptionDetails(leg).openInterest;
    if (_.isNil(oi)) return NA_VALUE;
    if (oi <= LOW_OPTION_OI_THRESHOLD) {
        return `${oi}`;
    }
    return undefined;
};

const getBidAskSpreadPercent = (leg: OptionLeg) => {
    const details = getOptionDetails(leg);
    if (!details.askPrice) return null;
    return Math.round((100 * (details.askPrice - (details.bidPrice ?? 0))) / details.askPrice);
};
export const isOptionWideBidAsk = (leg: OptionLeg): string | undefined => {
    const bidAskSpreadPercent = getBidAskSpreadPercent(leg);
    // If bid/ask spread is not available, then ask is 0 and it is wide
    // If it's not wide then return undefined
    if (_.isNil(bidAskSpreadPercent)) return NA_VALUE;
    if (bidAskSpreadPercent >= WIDE_BID_ASK_SPREAD_PERCENT_THRESHOLD) {
        return `${bidAskSpreadPercent}%`;
    }
    return undefined;
};

export const getOptionWarnings = (leg: OptionLeg) => {
    if (!leg?.quantity?.details) {
        return {
            anyWarnings: false,
            lowVol: NA_VALUE,
            lowOI: NA_VALUE,
            wideBidAsk: null
        };
    }
    const lowVol = isOptionLowVol(leg);
    const lowOI = isOptionLowOI(leg);
    // TODO: Wide bid/ask spread is DISABLED for now
    const wideBidAsk = null; // isOptionWideBidAsk(leg)
    const anyWarnings = !_.isNil(lowVol) || !_.isNil(lowOI) || !_.isNil(wideBidAsk);
    return { anyWarnings, lowVol, lowOI, wideBidAsk };
};

export const getOptionLegDetails = (strike: number, putsOrCalls: OptionLegDetailsMap) => {
    const strikeKey = strike.toFixed(2);
    const record = putsOrCalls[strikeKey];
    return record ? record : undefined;
};
