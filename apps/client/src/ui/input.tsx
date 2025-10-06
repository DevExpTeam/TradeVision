import { ComponentProps, MouseEvent, ReactNode, forwardRef, useEffect, useMemo, useRef, useState } from 'react';
import { cn } from '../utils/cn';
import { useDebouncedState } from './hooks';
import { TWPopover, TWPopoverAnchor, TWPopoverContent } from './popover';

export const Input = forwardRef<HTMLInputElement, ComponentProps<'input'>>(({ type, className, ...props }, ref) => {
    return (
        <input
            ref={ref}
            type={type}
            autoComplete="off"
            {...props}
            className={cn(
                'flex h-9 w-full rounded-md bg-transparent focus-visible:outline-none placeholder:text-sm placeholder:text-palette-gray-500',
                className
            )}
        />
    );
});
Input.displayName = 'Input';

interface InputWithAdornmentProps extends ComponentProps<'input'> {
    searchAdornment?: ReactNode;
    inputClassName?: string;
    endAdornment?: ReactNode;
}
export const InputWithAdornment = forwardRef<HTMLInputElement, InputWithAdornmentProps>(
    ({ className, searchAdornment, inputClassName, endAdornment, ...props }, ref) => {
        return (
            <div className={cn('flex items-center px-4 py-0 gap-2', className)}>
                {searchAdornment ?? null}
                <Input ref={ref} {...props} className={inputClassName} />
                {endAdornment ?? null}
            </div>
        );
    }
);
InputWithAdornment.displayName = 'InputWithAdornment';

interface InputWithAutocompleteProps<T> extends InputWithAdornmentProps {
    options: T[];
    filterFunction: (options: T[], value: string) => T[];
    autoCompleteRowComponent: (option: T) => ReactNode;
    onSearch: (option: T, e?: MouseEvent) => void;
    autoCompleteContentClassName?: string;
    onClose?: () => void;
    blurOnSearch?: boolean;
    anchorAsChild?: boolean;
    commaDelimited?: boolean;
}

export function InputWithAutoComplete<T extends { id: string }>({
    searchAdornment,
    inputClassName,
    filterFunction,
    autoCompleteContentClassName,
    autoCompleteRowComponent,
    options,
    onSearch,
    onClose,
    defaultValue,
    blurOnSearch = true,
    anchorAsChild = false,
    commaDelimited = false,
    ...props
}: InputWithAutocompleteProps<T>) {
    // const anchorEl = useRef<HTMLDivElement>(null);
    const [value, setValue] = useState('');
    const [visible, setVisible] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);
    const popoverRef = useRef<HTMLDivElement>(null);

    // small thing; this stops the search freezing when computing filter fn
    const debouncedValue = useDebouncedState(value);

    const filteredOptions = useMemo(
        () => (value && options ? filterFunction(options, debouncedValue) : undefined),
        [options, debouncedValue]
    );

    useEffect(() => {
        setValue(defaultValue?.toString() ?? '');
    }, [defaultValue]);

    const handleSearch = (option: T, e?: MouseEvent) => {
        onSearch(option, e);
        setVisible(false);
        onClose?.();
        if (blurOnSearch) inputRef.current?.blur();
    };

    return (
        <TWPopover open={visible && filteredOptions && filteredOptions.length > 0}>
            <TWPopoverAnchor asChild={anchorAsChild}>
                <InputWithAdornment
                    {...props}
                    ref={inputRef}
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    searchAdornment={searchAdornment}
                    className={cn('z-10', props.className)}
                    inputClassName={inputClassName}
                    onKeyDown={(e) => {
                        console.log(commaDelimited);
                        if (e.key == 'Escape') {
                            onClose?.();
                        } else if (
                            e.key === 'Enter' &&
                            ((commaDelimited && value.split(',').length > 0) || filteredOptions?.[0])
                        ) {
                            handleSearch({ id: value } as T);
                        } else {
                            setVisible(true);
                        }
                    }}
                    onFocus={() => setVisible(true)}
                    onBlur={(e) => {
                        if (e.relatedTarget && e.relatedTarget == popoverRef.current) return;
                        setVisible(false);
                        onClose?.();
                    }}
                />
            </TWPopoverAnchor>

            <TWPopoverContent
                className={cn(
                    'bg-gray-800 py-2 px-0 flex flex-col overflow-y-scroll shadow-md shadow-black/20 rounded-b-lg',
                    autoCompleteContentClassName
                )}
                ref={popoverRef}
                onOpenAutoFocus={(e) => e.preventDefault()}
                align="start"
                alignOffset={0}
            >
                {filteredOptions?.map((option) => (
                    <div key={option.id} className="" onClick={(e) => handleSearch(option, e)}>
                        {autoCompleteRowComponent(option)}
                    </div>
                ))}
            </TWPopoverContent>
        </TWPopover>
    );
}
