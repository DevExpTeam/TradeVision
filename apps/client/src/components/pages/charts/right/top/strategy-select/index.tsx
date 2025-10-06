import {
    optionStrategyAtom,
    optionStrategyOptionsAtom,
    rawLegsAtom,
    realtimePriceAtom,
    selectedOptionAtom
} from '@optionswatch/client/atom/visualizer';
import BearishIcon from '@optionswatch/client/components/common/icons/bearish';
import BullishIcon from '@optionswatch/client/components/common/icons/bullish';
import NeutralIcon from '@optionswatch/client/components/common/icons/neutral';
import {
    TWButton,
    TWSelect,
    TWSelectContent,
    TWSelectItem,
    TWSelectItemText,
    TWSelectSeparator,
    TWSelectTrigger
} from '@optionswatch/client/ui';
import { OptionStrategy } from '@optionswatch/common';
import { createOptionLegs } from '@optionswatch/utils';
import { useAtomValue, useSetAtom } from 'jotai';
import { ChevronDown } from 'lucide-react';
import { StrategySelectModal } from '../strategy-select-modal';

function StrategySelect() {
    // const optionStrategy = useAtomValue(optionStrategyAtom);
    // const optionStrategyOptions = useAtomValue(optionStrategyOptionsAtom);
    // const selectedStrategyStatus = useAtomValue(selectedStrategyStatusAtom);

    // const isMobile = useAtomValue(isMobileAtom);
    // const [popupOpen, setPopupOpen] = useState(false);

    // const updateStrategyHandlerMobile = (e: SelectChangeEvent<unknown>) => {
    //     const updatedStrategy = e.target.value as OptionStrategy;
    //     // reset init so it will re-calculate legs
    //     // setInitState({ leg: false });
    //     // setOptionStrategy(updatedStrategy);
    // };

    // const onMobileSelectHandle = (value: string) => {
    //     updateStrategyHandlerMobile({
    //         target: {
    //             value
    //         }
    //     } as SelectChangeEvent);
    //     setPopupOpen(false);
    // };

    // const ref = useRef<HTMLButtonElement>(null);

    // if (isMobile) {
    //     return (
    //         <>
    //             <S.MobileSelectSimulate onClick={() => setPopupOpen(true)}>
    //                 <StatusIndicatorIcon status={selectedStrategyStatus as StatusColors} />
    //                 <S.MobileOptionValue>{optionStrategy}</S.MobileOptionValue>
    //             </S.MobileSelectSimulate>
    //             <MobilePopup open={popupOpen} onOpenChange={() => setPopupOpen(false)}>
    //                 <S.MobileSelectWrapper>
    //                     {optionStrategyOptions.map((option) =>
    //                         option.type === 'subheader' ? (
    //                             <S.SelectSectionTitle key={option.value}>{option.value}</S.SelectSectionTitle>
    //                         ) : (
    //                             <S.SelectItem
    //                                 key={option.value}
    //                                 selected={option.value === optionStrategy}
    //                                 onClick={onMobileSelectHandle.bind(null, option.value)}
    //                             >
    //                                 {option.status && <StatusIndicatorIcon status={option.status as StatusColors} />}
    //                                 {option.label}
    //                             </S.SelectItem>
    //                         )
    //                     )}
    //                 </S.MobileSelectWrapper>
    //             </MobilePopup>
    //         </>
    //     );
    // }

    return (
        <>
            <div className="flex gap-1 items-center">
                <StrategySelectModal />
                <StrategyDropdown />
            </div>
        </>
    );
}

function StrategyDropdown() {
    const optionStrategy = useAtomValue(optionStrategyAtom);
    const optionStrategyOptions = useAtomValue(optionStrategyOptionsAtom);
    const lastPrice = useAtomValue(realtimePriceAtom);
    const chain = useAtomValue(selectedOptionAtom);
    const setRawLegsAtom = useSetAtom(rawLegsAtom);

    const updateStrategyHandler = (newStrategy: OptionStrategy) => {
        if (!lastPrice || !chain) return;
        const { calls, puts } = chain;
        setRawLegsAtom(createOptionLegs(newStrategy, calls, puts, lastPrice));
    };

    return (
        <TWSelect value={optionStrategy} onValueChange={(value) => updateStrategyHandler(value as OptionStrategy)}>
            <TWSelectTrigger asChild>
                <TWButton
                    size="icon"
                    variant="ghost"
                    className="bg-palette-gray-700 text-palette-gray-500 rounded-lg hover:opacity-80"
                >
                    <ChevronDown className="w-4 h-4 stroke-3" />
                </TWButton>
            </TWSelectTrigger>
            <TWSelectContent className="w-56" alignOffset={-90}>
                {optionStrategyOptions.map((strategy) => {
                    if (strategy.type === 'subheader') return <TWSelectSeparator key={strategy.value} />;
                    return (
                        <TWSelectItem
                            className="gap-2 data-[state=checked]:bg-gray-700"
                            key={strategy.value}
                            value={strategy.value}
                        >
                            {strategy.status === 'positive' && <BullishIcon />}
                            {strategy.status === 'negative' && <BearishIcon />}
                            {strategy.status === 'neutral' && <NeutralIcon />}
                            <TWSelectItemText>{strategy.label}</TWSelectItemText>
                        </TWSelectItem>
                    );
                })}
            </TWSelectContent>
        </TWSelect>
    );
}

export default StrategySelect;
