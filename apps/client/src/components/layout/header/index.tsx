import Link from 'next/link';
import { useRouter } from 'next/router';
import React, { useEffect, useMemo, useState } from 'react';

import { ClientRoutes } from '@optionswatch/common';

import Nav from '../../layout/nav';

import { useAtomValue } from 'jotai';
import { ReactComponent as LogoNewLight } from '../../../../public/logo-new-light.svg';
import { ReactComponent as LogoNew } from '../../../../public/logo-new.svg';
import { ReactComponent as Logo } from '../../../../public/logo.svg';
import { isDarkAtom } from '../../../atom/global/theme';
import { cn } from '../../../utils/cn';

interface HeaderProps {
    isNewDesignPage?: boolean;
}

const Header: React.FC<HeaderProps> = ({ isNewDesignPage }) => {
    const [scrollTop, setScrollTop] = useState(0);
    const router = useRouter();
    const isHomepage = useMemo(() => router.asPath === '/' || !!router.asPath.split('#')[1], [router]);

    const isDark = useAtomValue(isDarkAtom);

    useEffect(() => {
        const onWindowScroll = () => {
            setScrollTop(document.documentElement.scrollTop);
        };

        window.addEventListener('scroll', onWindowScroll, false);
        onWindowScroll();

        return () => {
            window.removeEventListener('scroll', onWindowScroll);
        };
    }, []);

    const headerHeight = 62;
    const fixed = !isHomepage && scrollTop > headerHeight;

    return (
        <div
            className={cn(
                'flex flex-col absolute top-0 left-0 right-0 transition-all duration-200 ease-in-out z-[1000]',
                isHomepage || isNewDesignPage
                    ? 'backdrop-blur-[32px] sticky top-0 -mt-[64px] bg-palette-black/20 light:bg-white/20 font-rethink-sans'
                    : 'bg-gray-700',
                fixed && 'fixed'
            )}
        >
            <Link href={'#trades'}>
                <div className="md:p-4.5 p-2 bg-palette-black light:bg-white w-full border-b border-palette-gray-700 light:border-palette-gray-100 flex items-center justify-center text-center relative">
                    <p className="ml-1 bg-gradient-to-r font-semibold md:text-base text-sm">
                        ✨ NEW: Track your trades effortlessly! Analyze performance, optimize strategies and stay ahead.
                    </p>
                </div>
            </Link>

            <div className="md:h-[64px] h-13 w-full px-4 flex items-center justify-between lg:px-4 md:px-3 sm:pr-0 ">
                <Link href={ClientRoutes.BASE_URL} className="flex w-[274.8px] lg:w-fit">
                    {isHomepage || isNewDesignPage ? (
                        isDark ? (
                            <LogoNew className="md:w-[121px] w-[107px]" />
                        ) : (
                            <LogoNewLight className="md:w-[121px] w-[107px]" />
                        )
                    ) : (
                        <Logo />
                    )}
                </Link>
                <Nav isHomepage={isHomepage} />
            </div>
        </div>
    );
};

export default Header;
