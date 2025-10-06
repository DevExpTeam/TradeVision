import React, { ReactNode, RefObject, useCallback, useEffect, useRef, useState } from 'react';

import { Header } from '@tanstack/react-table';
import { NumValueFilter } from './NumValueFilter';

import { SortDir } from '@optionswatch/common';
import { FormatterValue, IFilterOption, INumValueFilter } from '../config';
import { Check, MoveUp } from 'lucide-react';
import { useMediaQuery } from '@optionswatch/client/hooks/use-media-query';

interface IProps<Record, Col> {
    headerData: Header<Partial<Record>, unknown>;
    isOpen: boolean;
    onClose: () => void;
    resetFilter: (id: keyof Partial<Record>) => void;
    resetTab?: () => void;
    columnsTooltips: { [key in keyof Partial<Record>]: { Title: ReactNode; Description: ReactNode } };
    filterOptions: { [key in keyof Partial<Record>]: IFilterOption<FormatterValue, Col> };
}

export function TableHeadPopup<Record, Col>({
    headerData,
    isOpen,
    onClose,
    resetFilter,
    resetTab,
    columnsTooltips,
    filterOptions
}: IProps<Record, Col>) {
    const {
        id,
        column: { getIsSorted, getFilterValue, setFilterValue, clearSorting }
    } = headerData;
    const sortDirection = getIsSorted();
    const filterValue = getFilterValue();

    const filterOption = filterOptions[id as keyof Partial<Record>];
    const { Title, Description } = columnsTooltips[id as keyof Partial<Record>] || {};

    const onFilterClick = useCallback(
        (value: FormatterValue) => {
            if (filterOption?.defaultFilter ? filterOption.defaultFilter === value : value === 'all') {
                resetFilter(id as keyof Partial<Record>);
            } else {
                if (filterOption?.multiselect) {
                    setFilterValue((prev) => {
                        if (prev?.length) {
                            const valuesCopy = [...prev];
                            const itemIndex = valuesCopy.findIndex((item) => item === value);
                            if (itemIndex !== -1) {
                                valuesCopy.splice(itemIndex, 1);
                            } else {
                                valuesCopy.push(value);
                            }

                            if (valuesCopy.length) {
                                return valuesCopy;
                            } else {
                                resetFilter(id as keyof Partial<Record>);
                                onClose();
                                return undefined;
                            }
                        } else {
                            return [value];
                        }
                    });
                } else {
                    setFilterValue(value);
                }
            }
            resetTab?.();
        },
        [id, resetFilter, resetTab, filterOption, onClose]
    );

    const isDesktop = useMediaQuery('(min-width: 835px)');

    const toggleSorting = useCallback(
        (sortDir: SortDir) => {
            if (sortDirection === sortDir) {
                clearSorting();
            } else {
                headerData.column.toggleSorting(sortDir === SortDir.ASC ? false : true);
            }
            onClose();
        },
        [sortDirection, onClose]
    );

    useEffect(() => {
        if (!isDesktop && isOpen) {
            document.body.style.overflow = 'hidden';
            return () => {
                document.body.style.overflow = 'auto';
            };
        }
    }, [isDesktop, isOpen]);

    // hacks for ios safari to handle 'fixed' positioned modal with focused input bugs
    const popupRef = useRef<HTMLDivElement | null>(null);
    const containerRef = useRef<HTMLDivElement | null>(null);
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);

    const onFocus = useCallback(
        (inputRef: RefObject<HTMLElement>) => {
            if (isIOS) {
                const container = containerRef.current;
                const popup = popupRef.current;
                const input = inputRef.current;

                if (input && container && popup) {
                    input.style.transform = 'translateY(-1000px)';

                    container.style.height = `1500px`;
                    container.style.background = '#1D1F25';

                    setTimeout(() => {
                        input.style.transform = 'none';
                    }, 100);
                }
            }
        },
        [containerRef, popupRef, isIOS]
    );

    const onBlur = useCallback(() => {
        if (isIOS) {
            if (popupRef.current && containerRef.current) {
                popupRef.current.style.height = `100%`;
                containerRef.current.style.height = '100%';
                containerRef.current.style.background = 'rgba(17, 17, 18, 0.70)';
            }
        }
    }, [popupRef, containerRef, isIOS]);

    return (
        <div
            className="v-flex rounded-md bg-gray-900 w-50 max-mobile:w-full max-mobile:bg-gray-800"
            onClick={(e) => e.stopPropagation()}
            ref={popupRef}
        >
            <div className="hidden gap-2 my-4 mx-3 max-mobile:v-flex">
                <p className="text-lg font-bold">{filterOption?.sortTitle}</p>
                {Description && <p className="text-md text-gray-400 mb-3">{Description}</p>}
            </div>
            {!filterOption?.disableSorting && (
                <div className="v-flex items-start justify-between w-full p-3 pb-2 border-b border-b-[#292B32] last-of-type:border-b-0">
                    <p className="text-xs/3 text-white/50 mb-2 max-mobile:text-sm/normal">Sort</p>
                    <div
                        onClick={() => {
                            toggleSorting(SortDir.ASC);
                            resetTab?.();
                        }}
                        className="flex items-center gap-2 cursor-pointer w-full py-[7px] hover-transition hover:opacity-80 max-mobile:p-1 max-mobile:h-10"
                    >
                        <MoveUp size={14} className="hover-transition stroke-gray-500" />
                        <p className="text-xs/4.5 max-mobile:text-sm/normal">Ascending</p>
                        {sortDirection === 'asc' && <Check size={16} className="ml-auto stroke-branding-blue-light" />}
                    </div>
                    <div
                        onClick={() => {
                            toggleSorting(SortDir.DESC);
                            resetTab?.();
                        }}
                        className="flex items-center gap-2 cursor-pointer w-full py-[7px] hover-transition hover:opacity-80 max-mobile:p-1 max-mobile:h-10"
                    >
                        <MoveUp size={14} className="hover-transition rotate-180 stroke-gray-500" />
                        <p className="text-xs/4.5 max-mobile:text-sm/normal">Descending</p>
                        {sortDirection === 'desc' && <Check size={16} className="ml-auto stroke-branding-blue-light" />}
                    </div>
                </div>
            )}
            {(!!filterOption?.items || filterOption?.getFilterControlsFromUIFilters) && (
                <div className="v-flex items-start justify-between w-full p-3 pb-2 border-b border-b-[#292B32] last-of-type:border-b-0">
                    <p className="text-xs/3 text-white/50 mb-2 max-mobile:text-sm/normal">Filter</p>

                    {filterOption?.type === 'list' ? (
                        <>
                            {filterOption?.items?.map(({ label, value, description }) => (
                                <div
                                    key={value}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onFilterClick(value);
                                        if (
                                            !filterOption.multiselect ||
                                            (filterOption.multiselect &&
                                                value === (filterOption.defaultFilter || 'all'))
                                        ) {
                                            onClose();
                                        }
                                    }}
                                    className="flex items-baseline cursor-pointer w-full gap-1 py-[7px] hover-transition hover:opacity-80 max-mobile:p-1 max-mobile:h-10"
                                >
                                    <p className="text-xs/4.5 max-mobile:text-sm/normal">{label}</p>
                                    {description && (
                                        <p className="text-xs/4.5 text-[#8A8B8D] max-mobile:text-sm/normal">
                                            {description}
                                        </p>
                                    )}
                                    {((!filterValue &&
                                        (filterOption.defaultFilter
                                            ? filterOption.defaultFilter === value
                                            : value === 'all')) ||
                                        (Array.isArray(filterValue)
                                            ? filterValue.includes(value)
                                            : filterValue === value)) && (
                                        <Check size={16} className="ml-auto stroke-branding-blue-light" />
                                    )}
                                </div>
                            ))}
                        </>
                    ) : filterOption?.type === 'custom' && filterOption.renderComponent ? (
                        filterOption.renderComponent(filterValue as FormatterValue, onFilterClick)
                    ) : (
                        filterOption?.type === 'numValue' && (
                            <NumValueFilter<Col>
                                items={filterOption?.items}
                                onFilterClick={onFilterClick}
                                filter={filterValue as INumValueFilter}
                                onClose={onClose}
                                resetFilter={() => resetFilter(id as keyof Partial<Record>)}
                                isDesktop={isDesktop}
                                onInputFocus={onFocus}
                                onInputBlur={onBlur}
                                inputAdornment={filterOption?.inputAdornment}
                            />
                        )
                    )}
                </div>
            )}
        </div>
    );
}
