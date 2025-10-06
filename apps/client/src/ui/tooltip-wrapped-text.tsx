import { FC, useEffect, useRef, useState } from 'react';

import { useIsMobilePhone } from '@optionswatch/client/hooks';
import { cn } from '@optionswatch/client/utils/cn';
import { TWTooltip, TWTooltipContent, TWTooltipTrigger } from './tooltip';
import { TooltipContentProps } from '@radix-ui/react-tooltip';

interface IProps {
    text: string;
    className?: string;
    tooltipContentProps?: TooltipContentProps;
}

export const TWTooltipWrappedText: FC<IProps> = ({ text, className, tooltipContentProps, ...props }) => {
    const ref = useRef<HTMLParagraphElement>(null);
    const [isEllipsis, setIsEllipsis] = useState(false);
    const isMobilePhone = useIsMobilePhone(835);

    useEffect(() => {
        if (ref.current) {
            setIsEllipsis(ref.current.offsetWidth < ref.current.scrollWidth);
        }
    }, [ref]);

    return isEllipsis && !isMobilePhone ? (
        <TWTooltip>
            <TWTooltipTrigger className="w-full overflow-hidden">
                <p className={cn('text-ellipsis', className)}>{text}</p>
            </TWTooltipTrigger>
            <TWTooltipContent {...tooltipContentProps}>{text}</TWTooltipContent>
        </TWTooltip>
    ) : (
        <p ref={ref} className={cn('text-ellipsis', className)}>
            {text}
        </p>
    );
};
