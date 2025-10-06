import { forwardRef } from 'react';

import { ComponentProps } from 'react';
import { cn } from '../utils/cn';

export const TextArea = forwardRef<HTMLTextAreaElement, ComponentProps<'textarea'>>(({ className, ...props }, ref) => {
    return (
        <textarea
            ref={ref}
            {...props}
            className={cn(
                'min-h-9 p-4 w-full rounded-md bg-transparent focus-visible:outline-none placeholder:text-sm placeholder:text-palette-gray-500',
                className
            )}
        />
    );
});
TextArea.displayName = 'TextArea';
