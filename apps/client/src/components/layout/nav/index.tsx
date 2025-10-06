// import { Button, Stack, Typography } from '@mui/material';
import Link from 'next/link';
import { FC, useEffect, useState } from 'react';

import { useIsMobilePhone } from '@optionswatch/client/hooks';
import { ClientRoutes } from '@optionswatch/common';
import { useSession } from '@optionswatch/client/context/SessionProvider';

// import { ButtonsContainer, NavLinksContainer } from '@optionswatch/client/components/layout/nav/styled';

// import VisibilityIcon from '@mui/icons-material/Visibility';
// import PersonIcon from '@optionswatch/client/components/common/icons/person';
// import StatusIndicatorIcon from '@optionswatch/client/components/common/icons/status-indicator';
// import { AFFILIATE_DASHBOARD_PAGE } from '@optionswatch/client/components/pages/affilate/constants';
import { useAtom, useAtomValue } from 'jotai';
import { useRouter } from 'next/router';
import { isDarkAtom, ThemeTW, themeTWAtom } from '../../../atom/global/theme';
import { TWButton } from '../../../ui';
import { trackCTAClick } from '../../../utils/analytics';
import MoonIcon from '../../common/icons/moon';
import SunIcon from '../../common/icons/sun';
import FingerprintIcon from '../../common/icons/fingerprint';
interface IProps {
    isHomepage: boolean;
}

const NotLoginNav: FC<IProps> = ({ isHomepage }) => {
    const isMobile = useIsMobilePhone();
    const router = useRouter();
    // const isAffiliatePage = router.pathname.includes(ClientRoutes.AFFILIATE);

    const [theme, setTheme] = useAtom(themeTWAtom);
    const isDark = useAtomValue(isDarkAtom);

    const toggleTheme = () => {
        setTheme(theme === ThemeTW.Light ? ThemeTW.Dark : ThemeTW.Light);
    };

    useEffect(() => {
        return () => {
            document.body.style.overflow = 'auto';
        };
    }, []);

    // if (isAffiliatePage) {
    //     return (
    //         <>
    //             <NavLinksContainer component={'nav'}></NavLinksContainer>
    //             {!isMobile && (
    //                 <Typography
    //                     sx={{ fontSize: '15px', fontWeight: '600' }}
    //                     variant="body2"
    //                     color={(theme) => theme.palette.text.secondary}
    //                 >
    //                     Already an affiliate?
    //                 </Typography>
    //             )}
    //             <ButtonsContainer>
    //                 <a href={AFFILIATE_DASHBOARD_PAGE} className="sign-in">
    //                     <Button variant="secondary-back">
    //                         <Typography variant="button">Login To Dashboard</Typography>
    //                     </Button>
    //                 </a>
    //             </ButtonsContainer>
    //         </>
    //     );
    // }

    return (
        <>
            <div className="flex md:gap-6 gap-4 items-center">
                {process.env.NEXT_PUBLIC_TUTORIALS_ENABLED !== 'true' && (
                    <Link href={ClientRoutes.HELP} className="flex gap-2 font-semibold md:text-base text-xs">
                        Tutorials
                    </Link>
                )}
                <Link
                    href={ClientRoutes.SIGN_IN}
                    className="flex gap-2 items-center font-semibold md:text-base text-xs"
                >
                    <FingerprintIcon className="md:block hidden" />
                    Login
                </Link>
                <TWButton onClick={toggleTheme} variant="ghost" size={'icon'} className="md:text-base text-xs">
                    {isDark ? <SunIcon /> : <MoonIcon />}
                </TWButton>
                {(isHomepage || !isMobile) && (
                    <Link
                        onClick={() => trackCTAClick('navigation_bar', 'Sign up for free')}
                        href={ClientRoutes.SIGN_UP}
                    >
                        <TWButton variant="primaryNew" className="md:text-base md:px-4 text-xs px-2.5">
                            {isMobile ? 'Sign up' : 'Sign up for free'}
                        </TWButton>
                    </Link>
                )}
            </div>
        </>
    );
};

const Nav: FC<IProps> = ({ isHomepage }) => {
    const [isGuideVisited, setIsGuideVisited] = useState(true);
    const { session, eligibleForFreeTrial, subActive } = useSession();

    useEffect(() => {
        if (window.navigator.cookieEnabled) {
            setIsGuideVisited(!!localStorage.getItem('isGuideVisited'));
        }
    }, []);

    // if (!session) {
    return <NotLoginNav isHomepage={isHomepage} />;
    // }

    // return (
    //     <Stack component={'nav'} direction={'row'}>
    //         <MenuItem>
    //             <Link href={ClientRoutes.GUIDE_URL}>Guide</Link>
    //             {!isGuideVisited && (
    //                 <StatusIndicatorIcon sx={{ width: 8, height: 8, marginLeft: 1 }} status="negative" />
    //             )}
    //         </MenuItem>
    //         {session && (
    //             <MenuItem>
    //                 <Link href={ClientRoutes.CONTACT_US_URL}>Contact Us</Link>
    //             </MenuItem>
    //         )}

    //         {!session && (
    //             <MenuItem>
    //                 <Link href={ClientRoutes.SIGN_IN}>Log In</Link>
    //             </MenuItem>
    //         )}
    //         {!subActive && (
    //             <MenuItem>
    //                 <Link href={ClientRoutes.UPGRADE}>
    //                     <TrialButton variant={'contained'}>
    //                         {session ? 'Free Trial' : 'Sign up'}
    //                         {eligibleForFreeTrial && <>&nbsp; ✅</>}
    //                     </TrialButton>
    //                 </Link>
    //             </MenuItem>
    //         )}
    //         {session && subActive && (
    //             <MenuItem>
    //                 <Link href={ClientRoutes.WATCHLIST}>
    //                     <StyledAvatar>
    //                         <VisibilityIcon fontSize={'small'} />
    //                     </StyledAvatar>
    //                 </Link>
    //             </MenuItem>
    //         )}
    //         {session && (
    //             <MenuItem>
    //                 <Link href={ClientRoutes.ACCOUNT}>
    //                     <StyledAvatar>
    //                         <PersonIcon />
    //                     </StyledAvatar>
    //                 </Link>
    //             </MenuItem>
    //         )}
    //     </Stack>
    // );
};

export default Nav;
