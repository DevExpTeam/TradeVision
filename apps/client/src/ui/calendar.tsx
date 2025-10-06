import * as React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { DayPicker } from 'react-day-picker';
import { cn } from '../utils/cn';
import { TWButton, buttonVariants } from './button';

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

export function Calendar({ className, classNames, showOutsideDays = true, ...props }: CalendarProps) {
    return (
        <DayPicker
            showOutsideDays={showOutsideDays}
            className={cn('p-3', className)}
            classNames={{
                months: 'flex flex-col  space-y-4 sm:space-x-4 sm:space-y-0',
                month: 'space-y-4',
                month_caption: 'flex justify-center pt-1 relative items-center',
                caption_label: 'text-sm font-medium',
                nav: 'space-x-1 flex items-center',
                button_previous: cn(
                    buttonVariants({ variant: 'default' }),
                    'absolute left-1 h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100'
                ),
                button_next: cn(
                    buttonVariants({ variant: 'default' }),
                    'absolute right-1 h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100'
                ),
                month_grid: 'w-full border-collapse space-y-1',
                weekdays: 'flex',
                week: 'flex w-full mt-2',
                day: cn(
                    'relative p-0 text-center text-sm focus-within:relative focus-within:z-20 [&:has([aria-selected])]:bg-accent [&:has([aria-selected].day-outside)]:bg-accent/50 [&:has([aria-selected].day-range-end)]:rounded-r-md',
                    props.mode === 'range'
                        ? '[&:has(>.day-range-end)]:rounded-r-md [&:has(>.day-range-start)]:rounded-l-md first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md'
                        : '[&:has([aria-selected])]:rounded-md'
                ),
                day_button: cn(
                    buttonVariants({ variant: 'ghost' }),
                    'h-8 w-8 p-0 font-normal aria-selected:opacity-100'
                ),
                range_start: 'day-range-start',
                range_end: 'day-range-end',
                selected: 'bg-gray-600 hover:bg-gray-600 focus:bg-gray-400 rounded-md',
                today: 'bg-white text-black rounded-md',
                outside: 'day-outside text-gray-500 aria-selected:bg-accent/50 aria-selected:text-muted-foreground',
                disabled: 'text-muted-foreground opacity-50',
                range_middle: 'aria-selected:bg-accent aria-selected:text-accent-foreground',
                hidden: 'invisible',
                weekday: 'font-normal text-xs text-gray-500 w-8',
                ...classNames
            }}
            components={{
                PreviousMonthButton: ({ className, ...props }) => (
                    <TWButton className={className} {...props}>
                        <ChevronLeft className="h-4 w-4" />
                    </TWButton>
                ),
                NextMonthButton: ({ className, ...props }) => (
                    <TWButton className={className} {...props}>
                        <ChevronRight className="h-4 w-4" />
                    </TWButton>
                )
            }}
            {...props}
        />
    );
}
