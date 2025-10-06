import { ManualExecution } from '@optionswatch/common';
import { FC, KeyboardEventHandler } from 'react';
import {
    TWSelect,
    TWSelectContent,
    TWSelectItem,
    TWSelectItemText,
    TWSelectTrigger,
    TWSelectValue
} from '@optionswatch/client/ui';
import { ChevronDown } from 'lucide-react';

interface IProps {
    id: string;
    value: ManualExecution['action'];
    onChange: (val: ManualExecution['action']) => void;
    onKeyDown: KeyboardEventHandler<HTMLButtonElement>;
}

export const ActionSelect: FC<IProps> = ({ id, value, onChange, onKeyDown }) => {
    return (
        <TWSelect value={value} onValueChange={(v) => onChange(v as ManualExecution['action'])}>
            <TWSelectTrigger
                id={id}
                aria-label={id}
                onKeyDown={onKeyDown}
                className="group w-full h-full cursor-pointer flex justify-between items-center text-md px-4 bg-transparent"
            >
                <TWSelectValue />
                <ChevronDown className="w-4 h-4 stroke-3 stroke-gray-400 group-data-[state=open]:rotate-180 transition-transform duration-200" />
            </TWSelectTrigger>

            <TWSelectContent className="min-w-0">
                <TWSelectItem value="buy" tabIndex={1}>
                    <TWSelectItemText>Buy</TWSelectItemText>
                </TWSelectItem>
                <TWSelectItem value="sell" tabIndex={2}>
                    <TWSelectItemText>Sell</TWSelectItemText>
                </TWSelectItem>
            </TWSelectContent>
        </TWSelect>
    );
};
