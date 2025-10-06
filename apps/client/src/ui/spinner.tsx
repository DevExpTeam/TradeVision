import { cn } from '../utils/cn';

export function Spinner({ size = 24, className }: { size?: number; className?: string }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
            className={cn('animate-spin-75 stroke-branding-blue', className)}
        >
            <circle className="stroke-black/30 stroke-3 fill-none" cx="12" cy="12" r="10" />
            <circle
                className={'stroke-inherit stroke-3 fill-none'}
                cx="12"
                cy="12"
                r="10"
                strokeDasharray="21"
                strokeDashoffset="21"
            />
        </svg>
    );
}
