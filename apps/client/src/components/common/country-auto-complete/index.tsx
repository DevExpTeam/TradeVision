import React, { useMemo, useState } from 'react';
import { getData } from 'country-list';
import { InputWithAutoComplete } from '@optionswatch/client/ui/input';
import { CountryOption } from '@optionswatch/common';
import { cn } from '@optionswatch/client/utils/cn';

interface CountryAutocompleteProps {
    selectedCountries: string[] | null;
    disabled?: boolean;
    placeholder?: string;
    additionalCountries?: CountryOption[];
    onChange: (country: CountryOption) => void;
    renderOptions?: (options: CountryOptionWithId[]) => React.ReactNode;
    className?: string;
    previewClassName?: string;
    autoCompleteContentClassName?: string;
}

interface CountryOptionWithId extends CountryOption {
    id: string;
}

export const CountryAutocomplete: React.FC<CountryAutocompleteProps> = ({
    selectedCountries,
    disabled = false,
    placeholder,
    additionalCountries = [],
    onChange,
    renderOptions,
    className,
    previewClassName,
    autoCompleteContentClassName
}) => {
    const [searchOpen, setSearchOpen] = useState(false);

    const countries: CountryOptionWithId[] = useMemo(() => {
        const defaultCountries = getData().map((country) => ({
            id: country.code,
            code: country.code,
            label: country.name
        }));

        const additionalWithIds = additionalCountries.map((country) => ({
            ...country,
            id: country.code
        }));

        return [...defaultCountries, ...additionalWithIds].sort((a, b) => a.label.localeCompare(b.label));
    }, [additionalCountries]);

    const selectedCountriesOption = countries.filter((country) => selectedCountries?.includes(country.code)) ?? null;

    const filterFunction = (options: CountryOptionWithId[], value: string) => {
        const searchTerm = value.toLowerCase();

        if (!value) return options;
        return options.filter(
            (option) =>
                option.label.toLowerCase().includes(searchTerm) || option.code.toLowerCase().includes(searchTerm)
        );
    };

    const autoCompleteRowComponent = (option: CountryOptionWithId) => (
        <div className="px-4 py-2 hover:bg-gray-700 cursor-pointer w-full">
            {option.label} ({option.code})
        </div>
    );

    if (selectedCountriesOption && !searchOpen) {
        return (
            <div
                className={cn(
                    'w-full h-12 flex items-center px-4 bg-palette-gray-700 rounded-md cursor-pointer',
                    previewClassName
                )}
                onClick={() => setSearchOpen(true)}
            >
                {renderOptions?.(selectedCountriesOption) ||
                    selectedCountriesOption.map(({ code, label }) => `${label} (${code})`).join(', ')}
            </div>
        );
    }

    return (
        <InputWithAutoComplete
            options={countries}
            autoFocus={searchOpen}
            filterFunction={filterFunction}
            autoCompleteRowComponent={autoCompleteRowComponent}
            onSearch={(v) => {
                onChange(v);
                setSearchOpen(false);
            }}
            onClose={() => {
                setSearchOpen(false);
            }}
            disabled={disabled}
            placeholder={placeholder}
            className={cn('w-full bg-palette-gray-700 rounded-md h-12', className)}
            autoCompleteContentClassName={cn('px-0 w-full max-h-100', autoCompleteContentClassName)}
            onBlur={() => setSearchOpen(false)}
        />
    );
};
