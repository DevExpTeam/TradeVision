import { cn } from '@optionswatch/client/utils/cn';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import { InfoIcon } from 'lucide-react';
import { ComponentPropsWithoutRef, ElementRef, forwardRef } from 'react';

const TooltipProvider = TooltipPrimitive.Provider;

const TooltipRoot = TooltipPrimitive.Root;

export const TWTooltipTrigger = TooltipPrimitive.Trigger;

export const TWTooltipContent = forwardRef<
    ElementRef<typeof TooltipPrimitive.Content>,
    ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>
>(({ className, sideOffset = 4, ...props }, ref) => (
    <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
            ref={ref}
            sideOffset={sideOffset}
            className={cn(
                'flex flex-col leading-relaxed z-50 overflow-hidden rounded-md bg-gray-800 px-3 py-1.5 text-xs animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2',
                className
            )}
            /* Temp fix until z indexes are reworked */
            style={{
                zIndex: 1000
            }}
            {...props}
        />
    </TooltipPrimitive.Portal>
));
TWTooltipContent.displayName = 'TWTooltipContent';

export function TWTooltip({ children, delayDuration = 100 }) {
    return (
        <TooltipProvider delayDuration={delayDuration}>
            <TooltipRoot>{children}</TooltipRoot>
        </TooltipProvider>
    );
}

export function InfoTooltip({ className, children, ...props }: ComponentPropsWithoutRef<typeof TWTooltipContent>) {
    return (
        <TWTooltip>
            <TWTooltipTrigger asChild>
                <InfoIcon className="w-4 h-4 text-palette-gray-500" />
            </TWTooltipTrigger>
            <TWTooltipContent className={cn('py-3', className)} {...props}>
                {children}
            </TWTooltipContent>
        </TWTooltip>
    );
}
