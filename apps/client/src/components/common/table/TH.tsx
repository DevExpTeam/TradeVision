import { flexRender, Header } from '@tanstack/react-table';
import { forwardRef } from 'react';
import { TickerSearchCell } from './TickerSearchCell';
import { cn } from '@optionswatch/client/utils/cn';
import { ListFilter } from 'lucide-react';

interface IProps<Record> {
    header: Header<Partial<Record>, unknown>;
    isSearchCell: boolean;
    onTickerSearchChange: (id: string) => void;
    handleClick?: (headerData: Header<Partial<Record>, unknown>) => void;
    canFilterColumn: boolean;
}

export const TH = forwardRef(
    <Record extends object>(
        { header, isSearchCell, onTickerSearchChange, handleClick, canFilterColumn, ...props }: IProps<Record>,
        ref
    ) => {
        return (
            <th
                data-columnid={header.id}
                colSpan={header.colSpan}
                className={cn(
                    header.id,
                    isSearchCell &&
                        'search-cell !py-0 group focus-within:border-branding-blue-light focus-within:border',
                    'border-t border-b border-[#292B32] py-3 relative cursor-pointer hover-transition select-none min-w-[100px] bg-gray-800 hover:bg-[#292B32] [&:has(+:hover)]:before:opacity-0 first-of-type:pl-4 first-of-type:w-[300px] first-of-type:[&>div]:!pl-0 last-of-type:pr-0 last-of-type:before:hidden font-medium text-gray-500 whitespace-nowrap before:content-[""] before:absolute before:top-3 before:right-0 before:h-5 before:w-[1px] before:bg-[#292B32] before:hover-transition',
                    '[&_svg]:hover-transition',

                    // specific columns classes (move to table wrapper of specific page)
                    '[&.sentiment]:max-w-[120px] [&.sentiment]:w-[120px]',
                    '[&.last-price]:max-w-[150px] [&.last-price]:w-[150px]',
                    '[&.ticker,&.expiration,&.id]:sticky [&.ticker,&.expiration,&.id]:z-5 [&.ticker,&.expiration,&.id]:before:content-[""] [&.ticker,&.expiration,&.id]:before:absolute [&.ticker,&.expiration,&.id]:before:top-0 [&.ticker,&.expiration,&.id]:before:right-0 [&.ticker,&.expiration,&.id]:before:h-full [&.ticker,&.expiration,&.id]:before:w-[1px] [&.ticker,&.expiration,&.id]:before:bg-[#292B32] [&.ticker,&.expiration,&.id]:before:hover-transition',
                    '[&.ticker,&.id]:left-0 [&.ticker,&.id]:min-w-[228px]',
                    '[&.expiration]:left-[228px]',

                    'max-mobile:&.ticker,&.id]:min-w-[150px]',
                    'max-mobile:[&.expiration]:relative max-mobile:[&.expiration]:before:top-3 max-mobile:[&.expiration]:before:h-5'
                )}
                ref={ref}
                {...props}
            >
                {header.isPlaceholder ? null : (
                    <div className={cn('flex gap-1 items-center px-3 h-full', isSearchCell && 'absolute inset-0')}>
                        {isSearchCell ? (
                            <TickerSearchCell
                                onSearchRowClick={onTickerSearchChange}
                                onFilterClick={() => {
                                    handleClick?.(header);
                                }}
                            />
                        ) : (
                            <>
                                <p className="text-sm font-medium">
                                    {flexRender(header.column.columnDef.header, header.getContext())}
                                </p>
                                {canFilterColumn && (
                                    <ListFilter
                                        size={16}
                                        className={cn(
                                            isSearchCell ? 'ml-auto' : 'ml-initial',
                                            !!header.column.getIsSorted() || header.column.getIsFiltered()
                                                ? 'stroke-branding-blue-light'
                                                : 'stroke-gray-500',
                                            'hover-transition'
                                        )}
                                    />
                                )}
                            </>
                        )}
                    </div>
                )}
            </th>
        );
    }
);

TH.displayName = 'TH';
