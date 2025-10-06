import { optionLegsAtom, rawLegsAtom } from '@optionswatch/client/atom/visualizer';
import { useOutsideClick } from '@optionswatch/client/components/pages/charts/left/stock-chart/util';
import { Input, TWButton, TWPopoverContent } from '@optionswatch/client/ui';
import { cn } from '@optionswatch/client/utils/cn';
import { NA_VALUE, OptionLeg, WIDE_BID_ASK_SPREAD_PERCENT_THRESHOLD } from '@optionswatch/common';
import {
    convertDashedDateToSlashDate,
    getOptionBuyOrSell,
    getOptionCallOrPut,
    getOptionContracts,
    getOptionDetails,
    getOptionExpiration,
    getOptionPrice,
    getOptionStrike,
    getOptionTicker,
    getOptionWarnings
} from '@optionswatch/utils';
import { useAtom, useAtomValue } from 'jotai';
import { Circle, CircleAlert, Minus, Plus, Trash2, X } from 'lucide-react';
import { ReactNode, useMemo, useRef, useState } from 'react';

interface SliderPopupProps {
    show: boolean;
    onClose: () => void;
    coords: { x: number; y: number };
    leg: OptionLeg;
}

const getRoundedGreek = (args: { greek?: number; buyOrSell: 'buy' | 'sell' }) => {
    const { greek, buyOrSell } = args;
    if (!greek || greek == 0) return '-';
    const multipler = buyOrSell === 'buy' ? 1 : -1;
    if (Math.abs(greek) > 1) {
        return (greek * multipler).toFixed(2);
    }
    if (Math.abs(greek) < 1 && Math.abs(greek) > 0.1) {
        return (greek * multipler).toFixed(3);
    }
    return (greek * multipler).toFixed(4);
};

function InputWithClick({
    children,
    className,
    onChange
}: {
    children: ReactNode;
    className: string;
    onChange: (val: string) => void;
}) {
    const [value, setValue] = useState('');
    const [focused, setFocused] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    if (focused)
        return (
            <Input
                ref={inputRef}
                value={value}
                autoFocus
                onBlur={(e) => {
                    setFocused(false);
                    onChange(value);
                    setValue('');
                }}
                onChange={(e) => {
                    const result = ['-', ''].includes(e.target.value) ? e.target.value : parseInt(e.target.value);
                    if (Number.isNaN(result)) return;
                    setValue(e.target.value);
                }}
                onKeyDown={(e) => {
                    if (e.key == 'Escape' || (e.key == 'Backspace' && value == '')) {
                        setFocused(false);
                        setValue('');
                    } else if (e.key == 'Enter') {
                        setFocused(false);
                        onChange(value);
                        setValue('');
                    }
                }}
                className={cn(
                    className,
                    'ring-2 ring-branding-blue data-input-medium:text-base data-input-long:text-xs'
                )}
                data-input-medium={value.length == 4 || undefined}
                data-input-long={value.length >= 5 || undefined}
            />
        );

    return <div onClick={() => setFocused(true)}>{children}</div>;
}

function SliderPopup({ onClose, coords, leg, show }: SliderPopupProps) {
    const ref = useRef<HTMLDivElement>();
    useOutsideClick(ref, onClose);
    const date = convertDashedDateToSlashDate(getOptionExpiration(leg));
    const { anyWarnings, lowOI, lowVol, wideBidAsk } = getOptionWarnings(leg);
    const details = getOptionDetails(leg);
    const price = getOptionPrice(leg);

    const isBuy = getOptionBuyOrSell(leg) === 'buy';

    const [rawLegs, setRawLegs] = useAtom(rawLegsAtom);
    const optionLegs = useAtomValue(optionLegsAtom);

    const legIndex = useMemo(() => optionLegs?.indexOf(leg) ?? 0, [optionLegs, leg]);
    const rawLeg = useMemo(() => rawLegs?.[legIndex], [rawLegs, legIndex]);

    const changeLegType = (): void => {
        if (!rawLeg || !rawLegs) return;
        rawLegs[legIndex] = { ...rawLeg, clp: rawLeg.clp == 'C' ? 'P' : 'C' };
        setRawLegs([...rawLegs]);
    };

    const changeLegPosition = (): void => {
        if (!rawLeg || !rawLegs) return;
        rawLegs[legIndex] = { ...rawLeg, action: rawLeg.action == 'B' ? 'S' : 'B' };
        setRawLegs([...rawLegs]);
    };

    const handleQuantityChange = (quantity: number) => {
        if (!rawLeg || !rawLegs) return;
        const prevQuantity = rawLeg.quantity * (rawLeg.action == 'S' ? -1 : 1);
        const newQuantity = prevQuantity + quantity;
        if (newQuantity == 0) return;
        rawLegs[legIndex] = { ...rawLeg, quantity: Math.abs(newQuantity), action: newQuantity > 0 ? 'B' : 'S' };
        setRawLegs([...rawLegs]);
    };

    const handleQuantityInput = (newQuantity: number) => {
        if (!rawLeg || !rawLegs) return;
        if (newQuantity == 0) return;
        rawLegs[legIndex] = { ...rawLeg, quantity: Math.abs(newQuantity), action: newQuantity > 0 ? 'B' : 'S' };
        setRawLegs([...rawLegs]);
    };

    const removeLeg = () => {
        if (!rawLegs) return;
        const newLegs = rawLegs.filter((leg) => leg !== rawLeg);
        setRawLegs([...newLegs]);
        onClose();
    };

    return (
        <TWPopoverContent
            className="p-4 min-w-[290px] rounded-lg"
            side={isBuy ? 'right' : 'left'}
            align="start"
            sideOffset={6}
            alignOffset={coords.y - 220}
            onPointerDownOutside={onClose}
        >
            <X className="absolute top-2 right-2 text-palette-gray-500 w-4 h-4 cursor-pointer" onClick={onClose} />
            <span className="text-sm font-semibold pb-4">
                {`${getOptionTicker(leg)} ${getOptionStrike(leg)}${
                    getOptionCallOrPut(leg) === 'put' ? 'P' : 'C'
                } ${date}`}
            </span>
            <span className="h-[1px] bg-palette-gray-600 opacity-60 w-auto" />
            <div className="flex flex-row w-full">
                <div className="py-2 flex flex-row w-full">
                    <div className="flex flex-col items-center w-full gap-1">
                        <div className="flex items-center justify-evenly w-full">
                            <TWButton
                                variant="ghost"
                                className="text-xl"
                                size="icon"
                                disabled={rawLeg?.quantity === 1 && rawLeg?.action == 'B'}
                                onClick={() => handleQuantityChange(-1)}
                            >
                                <Minus className="w-6 h-6" />
                            </TWButton>

                            <InputWithClick
                                className="w-12 h-auto text-xl text-center font-semibold"
                                onChange={(value) => {
                                    const quantity = parseInt(value);
                                    if (Number.isNaN(quantity)) return;
                                    handleQuantityInput(quantity);
                                }}
                            >
                                <span className="text-xl font-semibold w-12 flex justify-center cursor-text hover:bg-white/5 rounded-md">
                                    {getOptionBuyOrSell(leg) === 'buy'
                                        ? getOptionContracts(leg) / 100
                                        : -getOptionContracts(leg) / 100}
                                </span>
                            </InputWithClick>
                            <TWButton
                                variant="ghost"
                                className="text-xl"
                                size="icon"
                                onClick={() => handleQuantityChange(1)}
                                disabled={rawLeg?.quantity == 1 && rawLeg?.action == 'S'}
                            >
                                <Plus className="w-6 h-6" />
                            </TWButton>
                        </div>
                        <span className="text-xs text-palette-gray-400 select-none">Quantity</span>
                    </div>
                    <span className="h-auto bg-palette-gray-600 w-[1px]" />
                    <div className="flex flex-col items-center w-full justify-center gap-1">
                        <span className="font-semibold leading-8 text-xl">${price ? price.toFixed(2) : NA_VALUE}</span>
                        <span className="text-xs text-palette-gray-400 select-none">Est. Price</span>
                    </div>
                </div>
            </div>
            <span className="h-[1px] bg-palette-gray-600 opacity-60 w-auto" />
            <div className="flex py-4 w-full text-xs gap-10">
                <div className="flex flex-col flex-1 gap-1">
                    <span className="flex justify-between">
                        <span className="text-palette-gray-400">Bid</span>
                        <span className="font-medium text-palette-green-400">${details.bidPrice}</span>
                    </span>
                    <span className="flex justify-between">
                        <span className="text-palette-gray-400">Volume</span>
                        <span className="font-medium">{details.volume ?? NA_VALUE}</span>
                    </span>
                    <span className="flex justify-between">
                        <span className="text-palette-gray-400">IV</span>
                        <span className="font-medium">{details.iv ? `${Math.round(details.iv * 100)}%` : '-'}</span>
                    </span>
                    <span className="flex justify-between">
                        <span className="text-palette-gray-400">Theta</span>
                        <span className="font-medium">
                            {getRoundedGreek({ greek: details.theta, buyOrSell: getOptionBuyOrSell(leg) })}
                        </span>
                    </span>
                    <span className="flex justify-between">
                        <span className="text-palette-gray-400">Vega</span>
                        <span className="font-medium">
                            {getRoundedGreek({ greek: details.vega, buyOrSell: getOptionBuyOrSell(leg) })}
                        </span>
                    </span>
                </div>
                <div className="flex flex-col flex-1 gap-1">
                    <span className="flex justify-between">
                        <span className="text-palette-gray-400">Ask</span>
                        <span className="font-medium text-palette-red-400">${details.askPrice}</span>
                    </span>
                    <span className="flex justify-between">
                        <span className="text-palette-gray-400">OI</span>
                        <span className="font-medium">{details.openInterest} </span>
                    </span>
                    <span className="flex justify-between">
                        <span className="text-palette-gray-400">Delta</span>
                        <span className="font-medium">
                            {getRoundedGreek({ greek: details.delta, buyOrSell: getOptionBuyOrSell(leg) })}
                        </span>
                    </span>
                    <span className="flex justify-between">
                        <span className="text-palette-gray-400">Gamma</span>
                        <span className="font-medium">
                            {getRoundedGreek({ greek: details.gamma, buyOrSell: getOptionBuyOrSell(leg) })}
                        </span>
                    </span>
                    <span className="flex justify-between">
                        <span className="text-palette-gray-400">Rho</span>
                        <span className="font-medium">
                            {getRoundedGreek({ greek: details.rho, buyOrSell: getOptionBuyOrSell(leg) })}
                        </span>
                    </span>
                </div>
            </div>
            {anyWarnings && (
                <div className="mb-6">
                    {(lowOI || lowVol) && (
                        <div className="flex gap-3 items-center bg-palette-orange-600 p-1.5 rounded-sm">
                            <CircleAlert className="w-4 h-4 text-palette-orange-500" />
                            {lowOI && (
                                <span className="text-[11px] text-palette-orange-500">Low Open Interest ({lowOI})</span>
                            )}
                            {lowVol && (
                                <span className="text-[11px] text-palette-orange-500">Low Volume ({lowVol})</span>
                            )}
                        </div>
                    )}
                    {wideBidAsk && (
                        <div className="flex justify-center items-center py-2 gap-2">
                            <Circle className="w-3 h-3 stroke-branding-blue fill-branding-blue" />
                            <span className="text-xs opacity-50">
                                Wide Bid / Ask Spread {'(>'}
                                {WIDE_BID_ASK_SPREAD_PERCENT_THRESHOLD}%{')'}:
                            </span>
                        </div>
                    )}
                </div>
            )}
            <div className="flex flex-row gap-2">
                <TWButton
                    variant="ghost"
                    className="h-8 text-xs font-semibold bg-palette-gray-600 px-3 w-1/2"
                    onClick={() => changeLegType()}
                >{`Switch to ${leg.trait?.callOrPut == 'call' ? 'Put' : 'Call'}`}</TWButton>
                <TWButton
                    variant="ghost"
                    className={cn(
                        'h-8 text-xs font-semibold bg-palette-gray-600 px-3 w-1/2',
                        leg.trait?.buyOrSell == 'buy' ? 'text-palette-red-400' : 'text-palette-green-400'
                    )}
                    onClick={() => changeLegPosition()}
                >
                    Switch to {leg.trait?.buyOrSell == 'buy' ? 'Sell' : 'Buy'}
                </TWButton>
                {optionLegs?.length && optionLegs.length > 1 && (
                    <TWButton
                        variant="ghost"
                        size="icon"
                        className="text-sm bg-palette-gray-600 shrink-0"
                        onClick={() => removeLeg()}
                    >
                        <Trash2 className="w-4 h-4 text-palette-gray-500" />
                    </TWButton>
                )}
            </div>
        </TWPopoverContent>
    );
}

export default SliderPopup;
