import { Root, SwitchProps, Thumb } from '@radix-ui/react-switch';
import { cn } from '../utils/cn';

export function TWSwitch(props: SwitchProps) {
    return (
        <Root
            {...props}
            className={cn(
                'relative h-[25px] w-[42px] cursor-default rounded-full bg-[#2A2D36]  outline-none  data-[state=checked]:bg-branding-blue',
                props.className
            )}
        >
            <Thumb className="block size-[21px] translate-x-0.5 rounded-full bg-white transition-transform duration-100 will-change-transform data-[state=checked]:translate-x-[19px]" />
        </Root>
    );
}
