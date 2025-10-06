import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useMemo, useState } from 'react';

import { ClientRoutes } from '@optionswatch/common';

import { TWButton } from '@optionswatch/client/ui';
import { trackCTAClick } from '../../../../../utils/analytics';
import { cn } from '../../../../../utils/cn';
import { useAtomValue } from 'jotai';
import { isDarkAtom } from '../../../../../atom/global/theme';

const getFeaturesConfig = (
    isDark: boolean
): Array<{ id: string; title: string; description: string; imagePath: string }> => [
    {
        id: 'email-alerts',
        title: 'TrendsAI Email Alerts',
        description:
            'Shortlist of tickers based on the our Buy & Hold Beating Indicator. Alerts sent mid trading day & after market close.',
        imagePath: '/images/feature-email-alerts.png'
    },
    {
        id: 'dark-pool',
        title: 'Dark Pool & Whale Trades Flow',
        description: `Catch the dark pool and block trades the institutional investors don't want you to see.`,
        imagePath: '/images/feature-dark-pool.png'
    },
    {
        id: 'trading-tools',
        title: 'User Friendly Trading Tools',
        description: 'Options Trade Set Up, Probability of Profit, Expected Move & Real Time Data',
        imagePath: isDark ? '/images/feature-trading-tools.png' : '/images/feature-trading-tools-light.png'
    }
];

export const Features = () => {
    const isDark = useAtomValue(isDarkAtom);
    const featuresConfig = useMemo(() => getFeaturesConfig(isDark), [isDark]);

    const [activeId, setActiveId] = useState(featuresConfig[0].id);
    const activeConfig = useMemo(() => featuresConfig.find(({ id }) => id === activeId), [activeId]);

    const getActiveImage = useCallback(
        () =>
            featuresConfig.map(({ imagePath, title, id }) => (
                <Image
                    key={imagePath}
                    priority
                    src={imagePath}
                    alt={title}
                    width={840}
                    height={700}
                    style={{ display: activeConfig?.id === id ? 'initial' : 'none' }}
                    className="animate-in fade-in duration-200 w-full h-auto md:min-w-auto md:h-[740px] md:mt-0 mt-8"
                />
            )),
        [featuresConfig, activeConfig]
    );

    return (
        <div className="mt-10 md:pt-7">
            <div className="relative flex flex-col w-full md:flex-row justify-between items-center md:gap-20 font-rethink-sans rounded-2xl">
                <div className="flex flex-col gap-2 w-full md:w-[408px] shrink-0">
                    {featuresConfig.map(({ id, title, description }) => (
                        <div
                            key={id}
                            onClick={() => setActiveId(id)}
                            className={cn(
                                'rounded-2xl w-full p-5 pr-4 bg-palette-gray-800/50 light:bg-palette-gray-200/50 flex flex-col text-left min-w-[360px] cursor-pointer gap-3 backdrop-blur-xl overflow-hidden',
                                id === activeId &&
                                    "bg-palette-gray-700 light:bg-palette-gray-100 relative after:absolute after:content-[''] after:top-0 after:left-0 after:h-full after:w-[6px] after:bg-palette-blue-300 light:after:bg-palette-blue-200"
                            )}
                        >
                            <span className="sm:text-xl font-semibold">{title}</span>
                            <span className="text-sm sm:text-base text-palette-gray-400 light:text-palette-gray-600">
                                {description}
                            </span>
                            <div className="max-md:hidden not-group-data-active:hidden absolute top-0 left-0 h-full w-[6px] bg-gradient-to-b from-branding-blue to-branding-purple" />
                        </div>
                    ))}
                    <Link
                        onClick={() => trackCTAClick('below_features_section', 'Start free trial')}
                        className="w-fit mt-10 md:block hidden"
                        href={ClientRoutes.SIGN_UP}
                    >
                        <TWButton variant={'primaryNew'} size={'lg'}>
                            Start free trial
                        </TWButton>
                    </Link>
                </div>
                {getActiveImage()}
                <Link
                    onClick={() => trackCTAClick('below_features_section', 'Start free trial')}
                    className="w-fit mt-10 md:hidden block"
                    href={ClientRoutes.SIGN_UP}
                >
                    <TWButton variant={'primaryNew'} size={'lg'}>
                        Start free trial
                    </TWButton>
                </Link>
            </div>
        </div>
    );
};
