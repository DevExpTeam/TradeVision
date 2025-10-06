import { FC } from 'react';
import { RefreshCcw } from 'lucide-react';

import { TWTooltip, TWTooltipContent, TWTooltipTrigger } from '@optionswatch/client/ui';
import { cn } from '@optionswatch/client/utils/cn';

interface IProps {
    isActive: boolean;
    onClick?: () => {};
    className?: string;
}

export const RefreshButton: FC<IProps> = ({ isActive, onClick, className }) => (
    <TWTooltip>
        <TWTooltipTrigger>
            <div
                className={cn(
                    'w-4 h-4 flex items-center justify-center cursor-pointer transition-all duration-200 ease-in: hover:opacity-80',
                    isActive && 'animate-spin-120',
                    className
                )}
                onClick={onClick || function () {}}
            >
                <RefreshCcw className={cn('w-full h-full text-gray-500', isActive && 'text-white')} />
            </div>
        </TWTooltipTrigger>

        <TWTooltipContent side="bottom">
            <p className="title text-xs/4 font-semibold">Refresh data</p>
        </TWTooltipContent>
    </TWTooltip>
);
