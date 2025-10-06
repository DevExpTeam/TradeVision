import * as PopoverPrimitive from '@radix-ui/react-popover';
import { ComponentPropsWithoutRef, ElementRef, forwardRef } from 'react';
import { cn } from '../utils/cn';
import { useMediaQuery } from '../hooks/use-media-query';
import { X } from 'lucide-react';

export const TWPopover = PopoverPrimitive.Root;

export const TWPopoverTrigger = PopoverPrimitive.Trigger;

export const TWPopoverAnchor = PopoverPrimitive.Anchor;

interface ContentProps extends ComponentPropsWithoutRef<typeof PopoverPrimitive.Content> {
    useMobileFullscreen?: boolean;
}
export const TWPopoverContent = forwardRef<ElementRef<typeof PopoverPrimitive.Content>, ContentProps>(
    ({ className, align = 'center', sideOffset = 4, useMobileFullscreen, ...props }, ref) => {
        const isMobile = useMediaQuery('(max-width: 768px)');
        const useMobile = useMobileFullscreen && isMobile;

        return useMobile ? (
            <PopoverPrimitive.Portal>
                <div className="!fixed !top-0 !left-0 !max-w-none !w-screen !h-screen !translate-none !z-[2000] bg-inherit [&>div]:first-of-type:!transform-none">
                    <PopoverPrimitive.Close className="absolute flex items-center right-4 top-4 rounded-2xl p-2 bg-palette-gray-800 transition-opacity cursor-pointer hover:opacity-80 focus:outline-none">
                        <X size={16} className="stroke-gray-400" />
                    </PopoverPrimitive.Close>
                    {props.children}
                </div>
            </PopoverPrimitive.Portal>
        ) : (
            <PopoverPrimitive.Portal>
                <PopoverPrimitive.Content
                    ref={ref}
                    align={align}
                    sideOffset={sideOffset}
                    className={cn(
                        'z-50 w-72 flex flex-col rounded-md bg-palette-gray-700 p-4 shadow-md outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2',
                        className
                    )}
                    {...props}
                />
            </PopoverPrimitive.Portal>
        );
    }
);
TWPopoverContent.displayName = 'TWPopoverContent';
