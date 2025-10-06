import React, { useState, useCallback, useRef, RefObject } from 'react';

import { FormatterValue, IFilterOption, INumValueFilter, IRangeValueFilter } from '../config';

import { QueryOp } from '@optionswatch/common';
import { Check } from 'lucide-react';
import { InputWithAdornment, TWButton } from '@optionswatch/client/ui';
import { cn } from '@optionswatch/client/utils/cn';

interface IProps<Col> {
    items: IFilterOption<FormatterValue, Col>['items'];
    onFilterClick: (value: INumValueFilter) => void;
    filter: INumValueFilter;
    onClose: () => void;
    resetFilter: () => void;
    isDesktop: boolean;
    onInputFocus?: (inputRef: RefObject<HTMLElement>) => void;
    onInputBlur?: () => void;
    inputAdornment?: string;
}

export function NumValueFilter<Col>({
    items = [],
    onFilterClick,
    filter,
    onClose,
    resetFilter,
    onInputFocus,
    onInputBlur,
    isDesktop,
    inputAdornment
}: IProps<Col>) {
    const [filterType, setFilterType] = useState(filter?.filterType || (items[0].value as QueryOp));
    const [inputValue, setInputValue] = useState(filter?.inputValue || 0);

    const handleSubmit = useCallback(() => {
        if (!inputValue) {
            setInputValue(0);
        }
        onFilterClick({ inputValue, filterType });
        onClose();
    }, [onFilterClick, onClose, inputValue, filterType, filter]);

    const clearAll = useCallback(() => {
        resetFilter();
        onClose();
    }, [resetFilter, onClose]);

    const onInputKeyDown = useCallback(
        (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
            if (inputValue && e.key === 'Enter') {
                handleSubmit();
            }
        },
        [inputValue, handleSubmit]
    );

    const inputRef = useRef<HTMLInputElement>(null);
    const minInputRef = useRef<HTMLInputElement>(null);
    const maxInputRef = useRef<HTMLInputElement>(null);

    return (
        <>
            {items.map(({ label, value, description }) => (
                <div
                    key={value}
                    onClick={() => {
                        if (filterType === QueryOp.BET && value !== QueryOp.BET) {
                            setInputValue(0);
                        } else if (value === QueryOp.BET) {
                            setInputValue({ min: 0, max: 0 });
                        }
                        setFilterType(value as QueryOp);
                    }}
                    className="flex items-center cursor-pointer w-full gap-1 py-[7px] hover-transition hover:opacity-80 max-mobile:p-1 max-mobile:h-10"
                >
                    <p className="text-xs/4.5 max-mobile:text-sm/normal">{label}</p>
                    {description && (
                        <p className="text-xs/4.5 text-[#8A8B8D] max-mobile:text-sm/normal">{description}</p>
                    )}

                    {filterType === value && <Check size={16} className="ml-auto stroke-branding-blue-light" />}
                </div>
            ))}
            <div className="flex items-center justify-between w-full gap-2 max-mobile:mt-1">
                {filterType === QueryOp.BET ? (
                    <>
                        <InputWithAdornment
                            type="number"
                            name="min"
                            placeholder="From"
                            ref={minInputRef}
                            value={(inputValue as IRangeValueFilter).min}
                            autoFocus={isDesktop}
                            onFocus={() => {
                                if (onInputFocus && inputRef) {
                                    onInputFocus(inputRef as RefObject<HTMLElement>);
                                }
                            }}
                            onBlur={onInputBlur}
                            onChange={({ target: { value, name } }) =>
                                setInputValue((prev) => ({ ...(prev as IRangeValueFilter), [name]: value }))
                            }
                            onKeyDown={onInputKeyDown}
                            // Need to implement adornment for the input
                            // endAdornment={inputAdornment}
                            inputClassName={cn(
                                'rounded-lg py-2.5 px-3 bg-[#1d1d23] text-xs/4.5 caret-branding-blue-light focus:border focus:border-branding-blue-light max-mobile:text-sm/normal max-mobile:bg-gray-900 max-mobile:py-6'
                            )}
                            className={cn('bg-[#1d1d23] text-xs/4.5 p-0 max-mobile:w-full')}
                        />
                        -
                        <InputWithAdornment
                            type="number"
                            name="max"
                            placeholder="To"
                            ref={maxInputRef}
                            value={(inputValue as IRangeValueFilter).max}
                            onFocus={() => {
                                if (onInputFocus && inputRef) {
                                    onInputFocus(inputRef as RefObject<HTMLElement>);
                                }
                            }}
                            onBlur={onInputBlur}
                            onChange={({ target: { value, name } }) =>
                                setInputValue((prev) => ({ ...(prev as IRangeValueFilter), [name]: value }))
                            }
                            onKeyDown={onInputKeyDown}
                            // Need to implement adornment for the input
                            // endAdornment={inputAdornment}
                            inputClassName={cn(
                                'rounded-lg py-2.5 px-3 bg-[#1d1d23] text-xs/4.5 caret-branding-blue-light focus:border focus:border-branding-blue-light max-mobile:text-sm/normal max-mobile:bg-gray-900 max-mobile:py-6'
                            )}
                            className={cn('bg-[#1d1d23] text-xs/4.5 p-0 max-mobile:w-full')}
                        />
                    </>
                ) : (
                    <InputWithAdornment
                        type="number"
                        name="num"
                        ref={inputRef}
                        value={inputValue as number}
                        autoFocus={isDesktop}
                        onFocus={() => {
                            if (onInputFocus && inputRef) {
                                onInputFocus(inputRef as RefObject<HTMLElement>);
                            }
                        }}
                        onBlur={onInputBlur}
                        onChange={({ target: { value } }) => setInputValue(value)}
                        onKeyDown={onInputKeyDown}
                        // endAdornment={inputAdornment}
                        inputClassName={cn(
                            'rounded-lg py-2.5 px-3 bg-[#1d1d23] text-xs/4.5 caret-branding-blue-light focus:border focus:border-branding-blue-light max-mobile:text-sm/normal max-mobile:bg-gray-900 max-mobile:py-6'
                        )}
                        className={cn('bg-[#1d1d23] text-xs/4.5 p-0 max-mobile:w-full')}
                    />
                )}
            </div>
            <div className="flex items-center gap-2 justify-between w-full mt-3 max-mobile:mt-4 max-mobile:flex-1 max-mobile:items-end">
                <TWButton
                    className="py-1.5 w-1/2 rounded-[28px] text-xs/4 bg-transparent text-gray-500"
                    variant="secondary"
                    onClick={clearAll}
                >
                    Clear all
                </TWButton>
                <TWButton
                    className="py-1.5 w-1/2 rounded-[28px] text-xs/4"
                    type="submit"
                    variant="primary"
                    onClick={handleSubmit}
                >
                    Apply
                </TWButton>
            </div>
        </>
    );
}
