import React, { FC, useMemo } from 'react';

interface IProps {
    color?: string;
    size: number;
    gradient?: string[];
}

export const ProgressBox: FC<IProps> = ({ size, color, gradient }) => {
    const numSpans = Math.round(size / 10);

    // spans with styling
    const spans = useMemo(() => {
        return Array.from({ length: 10 }).map((_, index) => {
            const isActive = index < numSpans;

            // default style
            if (!isActive) {
                return <span key={index} className="w-[3px] h-full rounded-[90px] bg-[#2a2d36]" />;
            }
            if (gradient && index < gradient.length) {
                const opacity = index === 0 ? 0.5 : index === 1 ? 0.8 : 1;
                return (
                    <span
                        key={index}
                        className="w-[3px] h-full rounded-[90px]"
                        style={{
                            background: gradient[index],
                            opacity: opacity
                        }}
                    />
                );
            } else if (color) {
                const opacity = 0.3 + index * 0.1;
                return (
                    <span
                        key={index}
                        className="w-[3px] h-full rounded-[90px]"
                        style={{
                            background: color,
                            opacity: opacity > 1 ? 1 : opacity
                        }}
                    />
                );
            } else {
                const opacity = 0.3 + index * 0.1;
                return (
                    <span
                        key={index}
                        className="w-[3px] h-full rounded-[90px] bg-[#2b63ff]"
                        style={{
                            opacity: opacity > 1 ? 1 : opacity
                        }}
                    />
                );
            }
        });
    }, [numSpans, color, gradient]);

    return <div className="flex h-4 gap-[3px] relative">{spans}</div>;
};
