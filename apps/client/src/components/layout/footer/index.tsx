import Link from 'next/link';
import { useRouter } from 'next/router';
import React, { useMemo } from 'react';

import { ClientRoutes } from '@optionswatch/common';

import { useAtomValue } from 'jotai';
import { ReactComponent as LogoIconLight } from '../../../../public/logo-icon_28px-light.svg';
import { ReactComponent as LogoIcon } from '../../../../public/logo-icon_28px.svg';
import { isDarkAtom } from '../../../atom/global/theme';

interface FooterProps {
    isDisplayLargeFooter?: boolean;
}

const Footer: React.FC<FooterProps> = ({ isDisplayLargeFooter }) => {
    const isDark = useAtomValue(isDarkAtom);
    const router = useRouter();
    const isHomepage = useMemo(() => router.asPath === '/' || !!router.asPath.split('#')[1], [router]);

    const isDisplayLF = isDisplayLargeFooter || isHomepage;

    if (router.pathname === ClientRoutes.SIGN_IN || router.pathname === ClientRoutes.SIGN_UP) {
        return null;
    }

    return isDisplayLF ? (
        <footer className="relative flex flex-wrap md:flex-row flex-col bg-palette-black light:bg-white items-center justify-start md:gap-8 gap-4 overflow-hidden md:px-8 px-4 py-6 text-[13px] text-palette-gray-400 light:text-palette-gray-600 font-rethink-sans border-t border-palette-gray-700 light:border-palette-gray-100">
            <div className="flex flex-row md:w-fit w-full items-center gap-6 flex-1">
                {isDark ? <LogoIcon /> : <LogoIconLight />}
                <Link href={ClientRoutes.TERMS_OF_SERVICE}>Terms of service</Link>
                <Link href={ClientRoutes.PRIVACY_POLICY}>Privacy policy</Link>
            </div>
            <div className="flex flex-row md:w-fit items-center gap-6 md:flex-1">
                <Link target="_blank" href="https://www.youtube.com/@TradeVisionOG">
                    Youtube
                </Link>
                <Link target="_blank" href="https://x.com/tradevisionOG">
                    X (Twitter)
                </Link>
                <p className="md:hidden">{`© ${new Date().getFullYear()} AceTrader, Inc.`}</p>
            </div>
            <p className="md:block hidden">{`© ${new Date().getFullYear()} AceTrader, Inc.`}</p>
        </footer>
    ) : (
        <footer className="absolute bottom-0 left-0 w-full h-[34px] border-t border-palette-gray-700 light:border-palette-gray-100">
            <div className="h-full flex items-center justify-between px-4 py-[11px] select-none text-[11px] bg-palette-black light:bg-white text-palette-gray-400 light:text-palette-gray-600 font-rethink-sans">
                <div className="flex items-center gap-6 flex-1">
                    <Link href={ClientRoutes.TERMS_OF_SERVICE}>Terms</Link>
                    <Link href={ClientRoutes.PRIVACY_POLICY}>Privacy</Link>
                </div>
                <div className="flex items-center gap-6 flex-1">
                    <Link target="_blank" href="https://www.youtube.com/@TradeVisionOG">
                        Youtube
                    </Link>
                    <Link target="_blank" href="https://x.com/tradevisionOG">
                        X (Twitter)
                    </Link>
                </div>
                {`© ${new Date().getFullYear()} AceTrader, Inc.`}
            </div>
        </footer>
    );
};

export default Footer;
