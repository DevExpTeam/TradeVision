import React, { FC, useCallback, useState } from 'react';

import { GraduationCap, X } from 'lucide-react';

const localStorageKey = 'unusual_trades_explanation_closed';

export const ExplanationPopup: FC = () => {
    const isClosedAlready = localStorage.getItem(localStorageKey) === 'true' ? true : false;

    const [isVisible, setIsVisible] = useState(!isClosedAlready);

    const onClose = useCallback(() => {
        setIsVisible(false);
        localStorage.setItem(localStorageKey, JSON.stringify(true));
    }, []);

    if (!isVisible) {
        return null;
    }

    return (
        <div className="flex justify-start gap-4 w-[calc(100%_-_32px)] ml-4 bg-gray-900 rounded-lg p-3 mb-4 max-mobile:hidden">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-800">
                <GraduationCap size={20} className="stroke-gray-500" />
            </div>

            <div className="v-flex gap-1 w-full max-w-[90%]">
                <p className="text-base/6 font-semibold">Dark Pool Trades</p>
                <p className="text-sm/5 text-gray-500">
                    {`We analyze options markets to track institutional activity, the "Dark Pool". That includes Dark Pool (private exchanges) trades, volume spikes, and large trades with large unusual trade positions. Institutional players are considered to have an informational edge in markets, so observing the traces they leave behind is useful when building your own strategy.`}
                </p>
                <a href="https://www.youtube.com/watch?v=utl3COSNQuQ" target="__blank">
                    <p className="text-sm/5 text-branding-blue-light">Watch tutorial on YouTube</p>
                </a>
            </div>
            <X onClick={onClose} className="hover-transition cursor-pointer hover:opacity-80 stroke-gray-500" />
        </div>
    );
};
