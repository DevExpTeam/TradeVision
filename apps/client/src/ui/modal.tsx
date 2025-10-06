import * as Dialog from '@radix-ui/react-dialog';
import { ComponentPropsWithoutRef, ElementRef, forwardRef, HTMLAttributes } from 'react';
import { ReactComponent as CloseIcon } from '../../public/images/close.svg';
import { cn } from '../utils/cn';
import { useMediaQuery } from '../hooks/use-media-query';

export const TWModal = Dialog.Root;

export const TWModalTrigger = Dialog.Trigger;

export const TWModalClose = Dialog.Close;

function ModalOverlay({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
    return (
        <Dialog.Overlay
            className={cn(
                'fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
                className
            )}
            {...props}
        />
    );
}

interface ContentProps extends ComponentPropsWithoutRef<typeof Dialog.Content> {
    useMobileFullscreen?: boolean;
}

export const TWModalContent = forwardRef<ElementRef<typeof Dialog.Content>, ContentProps>(
    ({ className, children, useMobileFullscreen = false, ...props }, ref) => {
        const isMobile = useMediaQuery('(max-width: 768px)');
        const useMobile = useMobileFullscreen && isMobile;

        return useMobile ? (
            <Dialog.Portal>
                <Dialog.Content
                    ref={ref}
                    className={cn(
                        'grid gap-4 bg-palette-gray-700 p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[10%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[10%] sm:rounded-lg',
                        '!fixed !top-0 !left-0 !w-screen !h-screen !z-[3000] !translate-none',
                        className
                    )}
                    {...props}
                >
                    {children}
                    <Dialog.Close className="absolute flex items-center right-4 top-4 rounded-2xl p-2 bg-palette-gray-800 transition-opacity cursor-pointer hover:opacity-80 focus:outline-none">
                        <CloseIcon className="h-4 w-4" />
                        <span className="sr-only">Close</span>
                    </Dialog.Close>
                </Dialog.Content>
            </Dialog.Portal>
        ) : (
            <Dialog.Portal>
                <ModalOverlay />
                <Dialog.Content
                    ref={ref}
                    className={cn(
                        'fixed left-[50%] top-[50%] z-50 grid w-full translate-x-[-50%] translate-y-[-50%] gap-4 bg-palette-gray-700 p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[10%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[10%] sm:rounded-lg',
                        className
                    )}
                    {...props}
                >
                    {children}
                    <Dialog.Close className="absolute flex items-center right-4 top-4 rounded-2xl p-2 bg-palette-gray-800 transition-opacity cursor-pointer hover:opacity-80 focus:outline-none">
                        <CloseIcon className="h-4 w-4" />
                        <span className="sr-only">Close</span>
                    </Dialog.Close>
                </Dialog.Content>
            </Dialog.Portal>
        );
    }
);
TWModalContent.displayName = 'TWModalContent';

// export function ModalExample() {
//     return (
//         <TWModal>
//             <TWModalTrigger asChild>
//                 <Button>click me!</Button>
//             </TWModalTrigger>
//             <TWModalContent>The modal content</TWModalContent>
//         </TWModal>
//     );
// }
