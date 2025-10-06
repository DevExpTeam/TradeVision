import * as Progress from '@radix-ui/react-progress';
import { ProgressProps } from '@radix-ui/react-progress';

export const TWProgress = (props: ProgressProps) => (
    <Progress.Root {...props} className="w-full h-1 rounded-full bg-palette-gray-500 overflow-hidden">
        <Progress.Indicator
            className="bg-lemon h-1 rounded-full transition-transform"
            style={{ transform: `translateX(-${100 - (props.value ?? 0)}%)` }}
        />
    </Progress.Root>
);
