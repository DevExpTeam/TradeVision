import * as SelectPrimitive from '@radix-ui/react-select';
import { cn } from '../utils/cn';

import { Check, X } from 'lucide-react';
import { ComponentProps, ComponentPropsWithoutRef, ElementRef, forwardRef, useCallback } from 'react';
import { useMediaQuery } from '../hooks/use-media-query';

export const TWSelect = SelectPrimitive.Root;

export const TWSelectGroup = SelectPrimitive.Group;

export const TWSelectValue = SelectPrimitive.Value;

export const TWSelectItemText = SelectPrimitive.ItemText;

export const TWSelectTrigger = forwardRef<
    ElementRef<typeof SelectPrimitive.Trigger>,
    ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger>
>(({ className, children, ...props }, ref) => (
    <SelectPrimitive.Trigger className={cn('focus:outline-none', className)} {...props} ref={ref}>
        {children}
    </SelectPrimitive.Trigger>
));
TWSelectTrigger.displayName = SelectPrimitive.Trigger.displayName;

interface ContentProps extends ComponentPropsWithoutRef<typeof SelectPrimitive.Content> {
    useMobileFullscreen?: boolean;
}

export const TWSelectContent = forwardRef<ElementRef<typeof SelectPrimitive.Content>, ContentProps>(
    ({ className, children, position = 'popper', useMobileFullscreen = false, ...props }, ref) => {
        const isMobile = useMediaQuery('(max-width: 768px)');
        const useMobile = useMobileFullscreen && isMobile;

        const closePopover = useCallback(() => {
            // hack to close the popover from the Content component
            const escapeEvent = new KeyboardEvent('keydown', {
                key: 'Escape',
                code: 'Escape',
                bubbles: true,
                cancelable: true
            });
            document.dispatchEvent(escapeEvent);
        }, []);

        return useMobile ? (
            <SelectPrimitive.Portal>
                <SelectPrimitive.Content
                    className={cn(
                        'relative min-w-[8rem] overflow-hidden rounded-md bg-gray-800 shadow-md shadow-black/50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2',
                        'data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1',
                        '!fixed !top-0 !left-0 !w-screen !h-screen !z-[2000]',
                        className
                    )}
                    {...props}
                >
                    <SelectPrimitive.Viewport className={cn('p-1', 'relative')}>
                        <div
                            onClick={closePopover}
                            className="absolute flex items-center right-4 top-4 rounded-2xl p-2 bg-palette-gray-800 transition-opacity cursor-pointer hover:opacity-80 focus:outline-none"
                        >
                            <X size={16} className="stroke-gray-400" />
                        </div>
                        {children}
                    </SelectPrimitive.Viewport>
                </SelectPrimitive.Content>
            </SelectPrimitive.Portal>
        ) : (
            <SelectPrimitive.Portal>
                <SelectPrimitive.Content
                    className={cn(
                        'relative z-50 max-h-full min-w-[8rem] overflow-hidden rounded-md bg-gray-800 shadow-md shadow-black/50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2',
                        position === 'popper' &&
                            'data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1',
                        className
                    )}
                    position={position}
                    {...props}
                >
                    <SelectPrimitive.Viewport
                        className={cn(
                            'p-1',
                            position === 'popper' &&
                                'h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)] overflow-y-scroll'
                        )}
                    >
                        {children}
                    </SelectPrimitive.Viewport>
                </SelectPrimitive.Content>
            </SelectPrimitive.Portal>
        );
    }
);
TWSelectContent.displayName = SelectPrimitive.Content.displayName;

export const TWSelectItem = forwardRef<
    ElementRef<typeof SelectPrimitive.Item>,
    ComponentProps<typeof SelectPrimitive.Item>
>(({ className, children, ...props }, ref) => {
    return (
        <SelectPrimitive.Item
            ref={ref}
            className={cn(
                'relative flex w-full cursor-default select-none items-center rounded-sm py-2.5 px-1.5 text-xs outline-none focus:bg-black/10 active:bg-gray-700 data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
                className
            )}
            {...props}
        >
            {children}
            <span className="ml-auto">
                <SelectPrimitive.ItemIndicator>
                    <Check className="w-4 h-4 text-branding-blue" />
                </SelectPrimitive.ItemIndicator>
            </span>
        </SelectPrimitive.Item>
    );
});
TWSelectItem.displayName = 'TWSelectItem';

export const TWSelectSeparator = SelectPrimitive.Separator;
