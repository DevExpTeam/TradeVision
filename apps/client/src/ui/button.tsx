import { cn } from '@optionswatch/client/utils/cn';
import { cva, type VariantProps } from 'class-variance-authority';
import { ButtonHTMLAttributes, forwardRef } from 'react';

export const buttonVariants = cva(
    'inline-flex items-center justify-center gap-2 whitespace-nowrap select-none rounded-md text-md cursor-pointer font-medium  transition-all focus-visible:outline-none   disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none', // [&_svg]:size-4 [&_svg]:shrink-0',
    {
        variants: {
            variant: {
                default: 'bg-gray-900 hover:bg-gray-800 active:bg-gray-700',
                ghost: 'hover:bg-white/8 active:bg-white/30',
                primary:
                    'rounded-4xl bg-gradient-to-r from-branding-blue to-branding-purple hover:opacity-80 active:opacity-100',
                secondary: 'bg-gray-800 rounded-4xl hover:opacity-80 active:bg-white/20',
                primaryNew: 'bg-lemon text-palette-black hover:bg-lemon-muted font-semibold active:bg-lemon/90',
                secondaryNew:
                    'bg-palette-black text-white hover:bg-palette-gray-800 light:hover:bg-palette-gray-100 font-semibold light:bg-white light:text-palette-black',
                reset: 'bg-transparent hover:bg-transparent active:bg-transparent rounded-none font-normal  '
            },
            size: {
                default: 'px-4 py-2',
                xs: 'px-2 text-[13px]',
                sm: 'h-9 rounded-md px-3',
                lg: 'h-12 rounded-md px-8',
                icon: 'h-8 w-8'
            }
        },
        defaultVariants: {
            variant: 'default',
            size: 'default'
        }
    }
);

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {}

export const TWButton = forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, ...props }, ref) => (
    <button className={cn(buttonVariants({ variant, size }), className)} ref={ref} {...props} />
));
TWButton.displayName = 'TWButton';
