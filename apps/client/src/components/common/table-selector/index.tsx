import React, { FC } from 'react';
import { cn } from '@optionswatch/client/utils/cn';

interface IProps {
    table: string;
    className?: string;
}
export const TableSelector: FC<IProps> = ({ table, className }) => {
    return (
        <div
            className={cn(
                'table-selector flex items-center justify-center gap-2 select-none max-mobile:bg-[unset] max-mobile:whitespace-nowrap max-mobile:!pl-0 max-mobile:justify-start',
                className
            )}
        >
            <p className="text-[15px]/4 font-semibold">{table}</p>
        </div>
    );
};
