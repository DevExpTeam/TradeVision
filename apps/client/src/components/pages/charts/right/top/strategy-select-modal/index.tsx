import {
    optionStrategyAtom,
    optionStrategyOptionsAtom,
    rawLegsAtom,
    realtimePriceAtom,
    selectedOptionAtom,
    selectedStrategyStatusAtom
} from '@optionswatch/client/atom/visualizer';
import BearishIcon from '@optionswatch/client/components/common/icons/bearish';
import BullishIcon from '@optionswatch/client/components/common/icons/bullish';
import NeutralIcon from '@optionswatch/client/components/common/icons/neutral';
import { OPTION_STRATEGY_TAGS_MAP, OptionStrategy, OptionStrategyTag } from '@optionswatch/common';
import { useAtomValue, useSetAtom } from 'jotai';
import Image from 'next/image';
import { StrategySelectTag } from '../strategy-select-tag';

import {
    TWButton,
    TWModal,
    TWModalContent,
    TWModalTrigger,
    TWRadioGroup,
    TWRadioGroupItem
} from '@optionswatch/client/ui';
import { cn } from '@optionswatch/client/utils/cn';
import { createOptionLegs, stringifyOptionStrategy } from '@optionswatch/utils';
import { DESCRIPTION_BY_STRATEGY_MAP } from './lib';

export function StrategySelectModal() {
    const optionStrategy = useAtomValue(optionStrategyAtom);
    const optionStrategyOptions = useAtomValue(optionStrategyOptionsAtom);
    const selectedStrategyStatus = useAtomValue(selectedStrategyStatusAtom);
    const setRawLegsAtom = useSetAtom(rawLegsAtom);
    const lastPrice = useAtomValue(realtimePriceAtom);
    const chain = useAtomValue(selectedOptionAtom);

    const updateStrategyHandler = (newStrategy: OptionStrategy) => {
        if (!lastPrice || !chain) return;
        const { calls, puts } = chain;
        setRawLegsAtom(createOptionLegs(newStrategy, calls, puts, lastPrice));
    };

    return (
        <TWModal>
            <TWModalTrigger asChild>
                <TWButton
                    variant="ghost"
                    className="flex px-2 gap-1 bg-palette-gray-700 text-palette-gray-500 items-center"
                >
                    <span
                        className="bg-price w-1.5 h-1.5 rounded-lg "
                        data-direction={selectedStrategyStatus == 'negative' ? 'down' : 'up'}
                    />
                    <span className="text-xs font-semibold text-palette-gray-500">{optionStrategy}</span>
                </TWButton>
            </TWModalTrigger>
            <TWModalContent className="w-[768px] top-[45%] gap-1">
                <span className="text-2xl font-bold">Trading strategy</span>
                <span className="text-sm text-palette-gray-500">
                    Select strategy to calculate and visualize the expected profit and loss.
                </span>

                <div className="flex gap-1 mt-4 overflow-hidden">
                    <TWRadioGroup
                        onValueChange={(value) => updateStrategyHandler(value as OptionStrategy)}
                        className={
                            'flex gap-0 flex-col w-[252px] max-h-[563px] overflow-y-scroll flex-shrink-0 bg-[#22252C] rounded-lg'
                        }
                    >
                        {optionStrategyOptions.map((option) =>
                            option.type === 'subheader' ? (
                                <span
                                    key={option.value}
                                    className="pl-3 pt-4 pb-1 text-palette-gray-500 text-sm leading-5"
                                >
                                    {option.value}
                                </span>
                            ) : (
                                <label htmlFor={'radio-' + option.value} key={option.value}>
                                    <span
                                        className={cn(
                                            'py-2 px-3 flex justify-between cursor-pointer hover:bg-gray-700 hover:bg-opacity-10 items-center w-full h-[40px] border-l-2 border-transparent',
                                            optionStrategy == option.value && 'bg-gray-700 border-branding-blue'
                                        )}
                                    >
                                        <span className="flex gap-2 items-center">
                                            {option.status === 'positive' && <BullishIcon />}
                                            {option.status === 'negative' && <BearishIcon />}
                                            {option.status === 'neutral' && <NeutralIcon />}
                                            <span className="text-sm">{option.label}</span>
                                        </span>

                                        <TWRadioGroupItem
                                            id={'radio-' + option.value}
                                            value={option.value}
                                            checked={optionStrategy === option.value}
                                            className="w-5 h-5"
                                        />
                                    </span>
                                </label>
                            )
                        )}
                    </TWRadioGroup>
                    <div className={'px-4 py-3 flex-1 max-h-[563px] overflow-y-scroll bg-[#22252C] rounded-lg'}>
                        <span className="text-sm font-medium">{optionStrategy}</span>
                        <span className="flex gap-2 mt-2 mb-4 flex-wrap">
                            {OPTION_STRATEGY_TAGS_MAP[optionStrategy]?.map((tag: OptionStrategyTag) => (
                                <StrategySelectTag key={tag} type={tag} />
                            ))}
                        </span>
                        <Image
                            alt={optionStrategy}
                            src={`/images/strategies/${stringifyOptionStrategy(optionStrategy).replace('/-', '')}.svg`}
                            width={460}
                            height={220}
                            style={{ margin: '0 auto' }}
                        />
                        <div className="text-sm mt-4 [&_li]:mb-3 [&_ol]:list-decimal [&_ol]:list-outside [&_ol]:ml-9 [&_p]:my-3">
                            {DESCRIPTION_BY_STRATEGY_MAP[optionStrategy]}
                        </div>
                    </div>
                </div>
            </TWModalContent>
        </TWModal>
    );
}
