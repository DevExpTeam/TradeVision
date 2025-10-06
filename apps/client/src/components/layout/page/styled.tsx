// import { styled } from '@mui/material/styles';
// import Box from '@mui/material/Box';
// import { PageProps } from '@optionswatch/client/components/layout/page/index';
// import { DESKTOP_TAB_BAR_WIDTH, MOBILE_PHONE_ADAPTIVE_WIDTH } from '@optionswatch/common';

// export const Body = styled(Box, {
//     shouldForwardProp: (prop) =>
//         prop != 'isMobileApp' && prop !== 'loggedIn' && prop !== 'isHomepage' && prop !== 'isLargeFooter'
// })<{ isMobileApp: boolean; loggedIn: boolean; isLargeFooter?: boolean; isHomepage: boolean }>(
//     ({ theme, isMobileApp, loggedIn, isHomepage, isLargeFooter }) => ({
//         // use this solution for now since we use separate layouts for homepage and app
//         ...(isHomepage && {
//             minHeight: '100%',
//             position: 'relative',
//             paddingTop: theme.size.header.height,
//             display: 'flex',
//             background: theme.palette.bg.default
//         }),

//         ...(!isHomepage && {
//             minHeight: '100%',
//             position: 'relative',
//             paddingTop: theme.size.header.height,
//             display: 'flex'
//         }),

//         ...(isLargeFooter && {
//             paddingBottom: 0,
//             background: theme.palette.bg.default
//         }),

//         ...(isMobileApp && {
//             paddingTop: 0,
//             paddingBottom: 0
//         }),
//         ...(loggedIn && {
//             paddingTop: 0
//         })
//     })
// );

// export const LeftPanel = styled(Box, { shouldForwardProp: (prop) => prop !== 'loggedIn' && prop !== 'isMobileApp' })<{
//     loggedIn: boolean;
//     isMobileApp: boolean;
// }>(({ loggedIn, isMobileApp }) => ({
//     width: `${loggedIn && !isMobileApp ? `calc(100% - ${DESKTOP_TAB_BAR_WIDTH}px)` : '100%'}`
// }));

// export const CustomContainer = styled(Box, { shouldForwardProp: (prop) => prop !== 'isHomepage' })<{
//     isHomepage: boolean;
// }>(({ theme, isHomepage }) => ({
//     marginRight: 0,
//     marginLeft: 'auto',
//     width: '100%',
//     height: '100%',
//     paddingLeft: isHomepage ? '0' : theme.spacing(4),
//     paddingRight: isHomepage ? '0' : theme.spacing(3)
// }));

// //
// //  everything
// //      mt-4 overflow-x-clip relative data-new-design:min-h-[500px]
// //
// //
// // not scrollable
// //  overflow-hidden not-data-table:pb-4
// //  h-[calc(100vh-62px-34px-32px)] max-h-[(100vh-62px-34px-32px)]
// //  data-session:h-[calc(100vh-16px)] data-session:max-h-[calc(100vh-16px)]
// //
// //
// //  max-md:mt-0 max-md:mb-0
// //

// export const Main = styled(Box, {
//     shouldForwardProp: (prop) =>
//         prop !== 'scrollable' && prop !== 'loggedIn' && prop !== 'isNewDesignPage' && prop !== 'isTable'
// })<Pick<PageProps, 'scrollable'> & { loggedIn: boolean; isNewDesignPage?: boolean; isTable?: boolean }>(
//     ({ theme, scrollable, loggedIn, isNewDesignPage = false, isTable = false }) => ({
//         marginTop: theme.spacing(2),
//         overflowX: 'clip',
//         position: 'relative',

//         ...(isNewDesignPage && {
//             minHeight: '500px'
//         }),

//         ...(!scrollable && {
//             overflow: 'hidden',
//             paddingBottom: isTable ? '0' : '16px',
//             height: `calc(100vh - ${
//                 theme.size.header.height + theme.size.footer.height + parseInt(theme.spacing(4), 10)
//             }px)`,
//             maxHeight: `calc(100vh - ${
//                 theme.size.header.height + theme.size.footer.height + parseInt(theme.spacing(4), 10)
//             }px)`,

//             ...(loggedIn && {
//                 height: `calc(100vh - ${parseInt(theme.spacing(2), 10)}px)`,
//                 maxHeight: `calc(100vh - ${parseInt(theme.spacing(2), 10)}px)`
//             })
//         }),

//         [theme.breakpoints.down(MOBILE_PHONE_ADAPTIVE_WIDTH)]: {
//             marginTop: 0,
//             marginBottom: 0,

//             ...(!scrollable && {
//                 height: `calc(var(--win-inner-height) - ${
//                     theme.size.footer.height + theme.size.header.height
//                 }px - var(--sab))`,
//                 maxHeight: `calc(var(--win-inner-height) - ${
//                     theme.size.footer.height + theme.size.header.height
//                 }px - var(--sab))`,

//                 ...(loggedIn && {
//                     height: `calc(var(--win-inner-height) - ${theme.size.tabbar.height}px - var(--sab))`,
//                     maxHeight: `calc(var(--win-inner-height) - ${theme.size.tabbar.height}px - var(--sab))`
//                 })
//             }),

//             ...(isNewDesignPage && {
//                 minHeight: '400px'
//             })
//         }
//     })
// );
