import { FC } from 'react';
import { CalendarDays } from 'lucide-react';
import { Calendar } from '@optionswatch/client/ui/calendar';
import { TWPopover, TWPopoverContent, TWPopoverTrigger } from '@optionswatch/client/ui';

export const DatePickerPopOver: FC<{ value?: string; onChange: (arg: string) => void }> = ({ value, onChange }) => {
    return (
        <TWPopover>
            <TWPopoverTrigger>
                <CalendarDays />
            </TWPopoverTrigger>
            <TWPopoverContent className="bg-gray-900 rounded-lg">
                <Calendar
                    timeZone="UTC"
                    mode="single"
                    selected={value ? new Date(value.split(' ')[0]) : new Date()}
                    onSelect={(date) => {
                        if (!date) return;

                        if (!value) {
                            onChange(date.toISOString().slice(0, 16).replace('T', ' '));
                        } else {
                            const datePart = date.toISOString().slice(0, 10);
                            const timePart = value.split(' ')[1];
                            onChange([datePart, timePart].join(' '));
                        }
                    }}
                    disabled={{ after: new Date() }}
                />
                <label className="flex gap-4 justify-end">
                    <span className="text-sm">Time:</span>
                    <input
                        type="time"
                        value={value?.split(' ')[1]}
                        onChange={(e) => {
                            if (!value) return;

                            const [date] = value.split(' ');

                            onChange([date, e.target.value].join(' '));
                        }}
                    />
                </label>
            </TWPopoverContent>
        </TWPopover>
    );
};
