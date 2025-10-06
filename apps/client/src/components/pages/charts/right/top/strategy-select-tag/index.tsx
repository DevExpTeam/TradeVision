import BearishIcon from '@optionswatch/client/components/common/icons/bearish';
import BullishIcon from '@optionswatch/client/components/common/icons/bullish';
import NeutralIcon from '@optionswatch/client/components/common/icons/neutral';
import { OptionStrategyTag } from '@optionswatch/common';
import { useMemo } from 'react';

import DirectionalIcon from '@optionswatch/client/components/common/icons/directional';
import WarningCircleIcon from '@optionswatch/client/components/common/icons/warning-circle';
import { Check } from 'lucide-react';

export const StrategySelectTag = ({ type }: { type: OptionStrategyTag }) => {
    const tagContent = useMemo(() => {
        switch (type) {
            case OptionStrategyTag.BULLISH:
                return (
                    <>
                        <BullishIcon />
                        Bullish
                    </>
                );
            case OptionStrategyTag.BEARISH:
                return (
                    <>
                        <BearishIcon />
                        Bearish
                    </>
                );
            case OptionStrategyTag.NEUTRAL:
                return (
                    <>
                        <NeutralIcon />
                        Neutral
                    </>
                );
            case OptionStrategyTag.LIMITED_PROFIT:
                return (
                    <>
                        <WarningCircleIcon />
                        Limited Profit
                    </>
                );
            case OptionStrategyTag.NEARLY_UNLIMITED_PROFIT:
                return (
                    <>
                        <Check className="w-4 h-4 stroke-positive" />
                        Nearly Unlimited Profit
                    </>
                );
            case OptionStrategyTag.UNLIMITED_PROFIT:
                return (
                    <>
                        <Check className="w-4 h-4 stroke-positive" />
                        Unlimited Profit
                    </>
                );
            case OptionStrategyTag.UNLIMITED_LOSS:
                return (
                    <>
                        <WarningCircleIcon />
                        Unlimited Loss
                    </>
                );
            case OptionStrategyTag.NEARLY_UNLIMITED_LOSS:
                return (
                    <>
                        <WarningCircleIcon />
                        Nearly Unlimited Loss
                    </>
                );
            case OptionStrategyTag.LIMITED_LOSS:
                return (
                    <>
                        <Check className="w-4 h-4 stroke-positive" />
                        Limited Loss
                    </>
                );
            case OptionStrategyTag.DIRECTIONAL:
                return (
                    <>
                        <DirectionalIcon />
                        Directional
                    </>
                );
            default:
                return null;
        }
    }, [type]);

    return (
        <span className="flex py-1 px-2 leading-4 items-center gap-1 rounded-xl bg-gray-900 text-white text-xs font-medium">
            {tagContent}
        </span>
    );
};
