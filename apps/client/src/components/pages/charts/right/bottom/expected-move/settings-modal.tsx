import {
    PercentageCalculationType,
    commissionAtom,
    expectedMovePercentileAtom,
    optionLegsAtom,
    percentageCalculationTypeAtom
} from '@optionswatch/client/atom/visualizer';
import { useSession } from '@optionswatch/client/context/SessionProvider';
import {
    InfoTooltip,
    InputWithAdornment,
    TWCheckbox,
    TWLabel,
    TWPopover,
    TWPopoverContent,
    TWPopoverTrigger,
    TWRadioGroup,
    TWRadioGroupItem
} from '@optionswatch/client/ui';
import { getInitialPayoffByCommission } from '@optionswatch/utils';
import { useAtom, useAtomValue } from 'jotai';
import { Settings, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { updateCommissionMAtom } from '../../../../../../atom/account/index';

export function OptionChartSettingsModal() {
    const { session } = useSession();

    const [percentileState, setPercentileState] = useAtom(expectedMovePercentileAtom);
    const [percentageCalculationType, setPercentageCalculationType] = useAtom(percentageCalculationTypeAtom);
    const [commissionValue, setCommissionValue] = useAtom(commissionAtom);

    const [open, setOpen] = useState(false);

    const optionLegs = useAtomValue(optionLegsAtom);
    const initialPayoff = !optionLegs ? null : getInitialPayoffByCommission(optionLegs, commissionValue);
    const inputRef = useRef<HTMLInputElement>(null);

    const [{ mutate: updateCommission }] = useAtom(updateCommissionMAtom);

    const userCommission = session?.user?.flags?.commission;

    useEffect(() => {
        const debounceTimer = setTimeout(() => {
            if (
                (userCommission && JSON.stringify(userCommission) !== JSON.stringify(commissionValue)) ||
                !userCommission
            ) {
                updateCommission({ commission: commissionValue });
            }
        }, 500);

        return () => clearTimeout(debounceTimer);
    }, [commissionValue]);

    useEffect(() => {
        if (userCommission) {
            setCommissionValue(userCommission);
        }
    }, [session?.user?.flags?.commission]);

    // const id = open ? 'commissions-popover' : undefined;
    if (!optionLegs) return null;

    return (
        <TWPopover open={open} onOpenChange={setOpen}>
            <TWPopoverTrigger className="flex items-center justify-center mr-3 ml-1 group-data-minimized:mb-13 w-5 h-5 cursor-pointer  transition-[margin] duration-300 data-[state=open]:text-palette-white">
                <Settings />
            </TWPopoverTrigger>
            <TWPopoverContent side="top" align="end" className="w-90 flex rounded-xl" sideOffset={16}>
                <X
                    className="absolute top-2 right-2 text-palette-gray-500 w-4 h-4 cursor-pointer"
                    onClick={() => setOpen(false)}
                />
                <div className="v-flex pb-7 gap-1">
                    <span className="font-semibold">Options Chart</span>
                    <span className="text-sm text-palette-gray-400">
                        Change how the options chart and strike slider behave.
                    </span>
                </div>
                <div className="text-sm flex flex-col gap-2">
                    <div>Expected Move</div>
                    <TWRadioGroup
                        className="grid-cols-2 min-w-36"
                        value={percentileState}
                        onValueChange={(v) => setPercentileState(v as '68' | '85')}
                    >
                        <div className="flex items-center space-x-2">
                            <TWRadioGroupItem value="68" id="r68" />
                            <TWLabel htmlFor="r68">68%</TWLabel>
                        </div>
                        <div className="flex items-center space-x-2">
                            <TWRadioGroupItem value="85" id="r85" />
                            <TWLabel htmlFor="r85">85%</TWLabel>
                        </div>
                    </TWRadioGroup>
                </div>
                <span className="h-px w-auto bg-palette-gray-600 my-4" />
                <div className="text-sm flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                        Percentages
                        <InfoTooltip side="top" className="shadow-black/20 shadow-md">
                            Changes the base value that option chart percentages are calculated from.
                        </InfoTooltip>
                    </div>
                    <TWRadioGroup
                        className="flex flex-col gap-2"
                        value={percentageCalculationType as unknown as string}
                        onValueChange={(v) => setPercentageCalculationType(v as unknown as PercentageCalculationType)}
                    >
                        <div className="flex items-center space-x-2">
                            <TWRadioGroupItem
                                value={PercentageCalculationType.CREDIT_DEBIT as unknown as string}
                                id="rcreditdebit"
                            />
                            <TWLabel htmlFor="rcreditdebit">Net Credit/Debit</TWLabel>
                        </div>
                        <div className="flex items-center space-x-2">
                            <TWRadioGroupItem
                                value={PercentageCalculationType.MAX_LOSS as unknown as string}
                                id="rmaxloss"
                            />
                            <TWLabel htmlFor="rmaxloss">Max Loss</TWLabel>
                        </div>
                    </TWRadioGroup>
                </div>
                <span className="h-px w-auto bg-palette-gray-600 my-4" />
                <div className="text-sm flex flex-col gap-2">
                    <div className="flex flex-col gap-2">
                        <span>Commission (per contract)</span>
                    </div>
                    <div className="flex flex-col gap-3">
                        <div className="flex gap-4">
                            <InputWithAdornment
                                ref={inputRef}
                                className="w-32 bg-gray-900 rounded-md h-8"
                                searchAdornment={<span className="text-gray-500">$</span>}
                                value={commissionValue.perContract ?? ''}
                                type="number"
                                inputMode="decimal"
                                step="0.01"
                                min="0"
                                onChange={(event) => {
                                    const inputValue = event.target.value;
                                    if (inputValue === '') {
                                        setCommissionValue({
                                            ...commissionValue,
                                            perContract: undefined
                                        });
                                        return;
                                    }
                                    const number = parseFloat(inputValue);
                                    if (!isNaN(number) && number >= 0) {
                                        setCommissionValue({
                                            ...commissionValue,
                                            perContract: number
                                        });
                                    }
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputRef.current?.blur();
                                    }
                                }}
                            />

                            <div className="flex items-center space-x-2">
                                <TWCheckbox
                                    id="roundtrip"
                                    checked={commissionValue.roundTrip}
                                    onCheckedChange={(value) => {
                                        setCommissionValue({
                                            ...commissionValue,
                                            roundTrip: value === 'indeterminate' ? false : value
                                        });
                                    }}
                                />
                                <TWLabel htmlFor="roundtrip" className="flex items-center gap-2 text-xs">
                                    Round Trip
                                    <InfoTooltip side="top" align="end" className="shadow-black/20 shadow-md">
                                        Commission is multiplied by 2 for entry + exit executions.
                                    </InfoTooltip>
                                </TWLabel>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center justify-between text-sm gap-3 py-2.5 px-1.5 bg-palette-gray-600 rounded-md mt-2">
                        <span className="text-palette-gray-400">Total Commission:</span>
                        <span className="font-semibold">${initialPayoff?.toFixed(2)}</span>
                    </div>
                </div>
            </TWPopoverContent>
        </TWPopover>
    );
}
