import React, { FC } from 'react';
import { cn } from '@optionswatch/client/utils/cn';

interface IProps {
    open: boolean;
    statusText?: string;
    useDivider?: boolean;
}

export const Status: FC<IProps> = ({ open, statusText, useDivider }) => (
    <p
        className={cn(
            'relative text-xs/4 text-gray-500 flex items-center gap-1.5 font-semibold whitespace-normal before:text-red-500 before:content-[""] before:w-1.5 before:h-1.5 before:rounded-full after:content-[""] after:absolute after:right-[-8px] after:h-5 after:w-[1px] after:bg-[#292B32] max-mobile:cursor-[initial] max-mobile:p-0',
            open ? 'before:bg-positive' : '!text-palette-orange-500 before:bg-palette-orange-500',
            !useDivider && 'after:hidden'
        )}
    >
        {statusText}
    </p>
);
