import { cloneElement, FC, ReactElement, ReactNode, useEffect, useState } from 'react';
import { TWButton, TWPopover, TWPopoverAnchor, TWPopoverContent } from '@optionswatch/client/ui';

interface IProps {
    description: ReactNode;
    children: ReactElement;
    featureHintKey: string;
}

export const OnboardingTooltip: FC<IProps> = ({ description, children, featureHintKey }) => {
    const [showPopover, setShowPopover] = useState(false);

    useEffect(() => {
        const hasSeenFeature = localStorage.getItem(featureHintKey);
        if (!hasSeenFeature) {
            const timer = setTimeout(() => {
                setShowPopover(true);
            }, 500);
            return () => clearTimeout(timer);
        }
    }, []);

    const handleGotIt = () => {
        localStorage.setItem(featureHintKey, 'true');
        setShowPopover(false);
    };

    return (
        <>
            <TWPopover open={showPopover}>
                <TWPopoverAnchor asChild>
                    {cloneElement(children, { style: showPopover ? { zIndex: '10000' } : {} } as any)}
                </TWPopoverAnchor>
                <TWPopoverContent side="top" className="text-sm gap-1 py-3 px-4 rounded-lg">
                    <span className="text-lemon font-bold">New!</span>
                    <span>{description}</span>
                    <TWButton variant="primaryNew" className="py-2 mt-2 text-xs" onClick={handleGotIt}>
                        Got it
                    </TWButton>
                </TWPopoverContent>
            </TWPopover>
            {showPopover && <div className="fixed top-0 left-0 bottom-0 right-0 bg-black/50 backdrop-blur-xs z-1000" />}
        </>
    );
};
