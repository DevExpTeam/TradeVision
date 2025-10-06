import { TWButton } from '@optionswatch/client/ui';
import { cn } from '@optionswatch/client/utils/cn';

interface IProps<T> {
    selected: T;
    values: { label: string; value: T }[];
    onChange: (value: T) => void;
    className?: string;
}

export function Switcher<T>({ values, selected, onChange, className }: IProps<T>) {
    return (
        <div className={cn('flex gap-0.5 self-center bg-gray-900 rounded-lg p-1 max-md:p-0.5', className)}>
            {values.map((val) => {
                return (
                    <TWButton
                        key={val.value as string}
                        className="flex text-xs select-none font-semibold items-center py-1.5 px-3 transition-color duration-150 rounded-lg bg-gray-900 whitespace-nowrap outline-2 outline-transparent data-selected:outline-gray-600 data-selected:text-black data-selected:bg-white max-md:px-2"
                        data-selected={val.value == selected || undefined}
                        onClick={() => {
                            onChange(val.value);
                        }}
                    >
                        {val.label}
                    </TWButton>
                );
            })}
        </div>
    );
}
