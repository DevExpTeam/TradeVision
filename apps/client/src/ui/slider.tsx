import * as SliderPrimitive from '@radix-ui/react-slider';
import { forwardRef } from 'react';
import { cn } from '../utils/cn';

export const TWSlider = forwardRef<
    React.ElementRef<typeof SliderPrimitive.Root>,
    React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root>
>(({ className, ...props }, ref) => (
    <SliderPrimitive.Root
        ref={ref}
        className={cn('relative flex w-full touch-none select-none items-center', className)}
        {...props}
    >
        <SliderPrimitive.Track className="relative h-0.5 w-full grow overflow-hidden rounded-full bg-palette-gray-600">
            <SliderPrimitive.Range className="absolute h-full bg-palette-gray-400" />
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb className="block h-3 w-3 rounded-full bg-palette-gray-400 shadow transition-colors focus:outline-none  disabled:pointer-events-none disabled:opacity-50" />
    </SliderPrimitive.Root>
));
TWSlider.displayName = SliderPrimitive.Root.displayName;
