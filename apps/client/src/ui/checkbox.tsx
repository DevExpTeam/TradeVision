import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import { Check } from 'lucide-react';
import * as React from 'react';
import { cn } from '../utils/cn';

export const TWCheckbox = React.forwardRef<
    React.ElementRef<typeof CheckboxPrimitive.Root>,
    React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>
>(({ className, ...props }, ref) => (
    <CheckboxPrimitive.Root
        ref={ref}
        className={cn(
            'peer h-4 w-4 shrink-0 rounded-sm border cursor-pointer border-palette-gray-500 shadow hover:ring-5 ring-white/10 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50',
            'data-[state=checked]:bg-palette-white data-[state=checked]:border-palette-white',
            className
        )}
        {...props}
    >
        <CheckboxPrimitive.Indicator className={cn('flex items-center justify-center text-palette-black')}>
            <Check className="h-4 w-4 stroke-3" />
        </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
));
TWCheckbox.displayName = CheckboxPrimitive.Root.displayName;
