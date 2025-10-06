// import { styled } from '@mui/material/styles';
// import Box from '@mui/material/Box';
// import { newThemeScrollbarStyles } from '@optionswatch/client/theme/styles/scrollbar';
// import Link from 'next/link';
// import { MOBILE_PHONE_ADAPTIVE_WIDTH } from '@optionswatch/common';

// export const StockCard = styled(Link, { shouldForwardProp: (prop) => prop !== 'active' })<{ active: boolean }>(
//     ({ theme, active }) => ({
//         display: 'flex',
//         flexDirection: 'row',
//         justifyContent: 'space-between',
//         borderRadius: '6px',
//         width: '100%',
//         padding: '16px',
//         background: active ? theme.palette.background.default : 'transparent',
//         position: 'relative',
//         cursor: 'pointer',
//         transition: 'all .2s ease-in',
//         overflow: 'hidden',
//         color: theme.palette.text.primary,
//         minHeight: '76px',

//         '&:hover': {
//             opacity: '0.8'
//         },

//         ...(active && {
//             '&:after': {
//                 content: '""',
//                 position: 'absolute',
//                 top: '0px',
//                 left: '0px',
//                 height: '100%',
//                 width: '6px',
//                 background: 'linear-gradient(180deg, #1363FF 0%, #764AFF 100%)'
//             }
//         }),
//         [theme.breakpoints.down(835)]: {
//             display: 'flex'
//         },

//         [theme.breakpoints.down(MOBILE_PHONE_ADAPTIVE_WIDTH)]: {
//             padding: '8px',
//             minHeight: '56px',

//             '& > .MuiStack-root': {
//                 paddingLeft: '4px'
//             }
//         }
//     })
// );

// export const StockCardrRowWrapper = styled(Box)(({ theme }) => ({
//     display: 'flex',
//     flexDirection: 'row',
//     alignItems: 'flex-end',
//     gap: '4px',

//     '& > .MuiTypography-root': {
//         whiteSpace: 'nowrap',

//         '&.MuiTypography-body1': {
//             fontSize: '18px',
//             fontWeight: '500',
//             lineHeight: '20px'
//         },
//         '&.MuiTypography-caption': {
//             fontSize: '14px',
//             fontWeight: '400',
//             lineHeight: '18px',
//             color: theme.palette.text.secondary,
//             overflow: 'hidden',
//             textOverflow: 'ellipsis'
//         },
//         '&.MuiTypography-body2': {
//             fontSize: '14px',
//             fontWeight: '500',
//             lineHeight: '18px',
//             color: theme.palette.text.primary
//         }
//     },

//     [theme.breakpoints.down(MOBILE_PHONE_ADAPTIVE_WIDTH)]: {
//         '& > .MuiTypography-root': {
//             '&.MuiTypography-body1, &.MuiTypography-body2': {
//                 fontSize: '14px',
//                 lineHeight: '14px'
//             },

//             '&.MuiTypography-caption': {
//                 fontSize: '12px',
//                 lineHeight: '12px'
//             }
//         }
//     }
// }));

// export const SidebarWrapper = styled(Box, {
//     shouldForwardProp: (prop) => prop !== 'searchedTicker' && prop !== 'expanded'
// })<{
//     searchedTicker: boolean;
//     expanded: boolean;
// }>(({ theme, searchedTicker, expanded }) => ({
//     display: 'flex',
//     flexDirection: 'column',
//     height: '100%',
//     position: 'relative',
//     transition: 'all .2s ease-in',
//     width: expanded ? '360px' : '0px',
//     borderRadius: '8px',

//     [theme.breakpoints.down(900)]: {
//         width: expanded ? '240px' : '0px'
//     },
//     [theme.breakpoints.down(MOBILE_PHONE_ADAPTIVE_WIDTH)]: {
//         width: '100%',
//         maxHeight: 'calc(50% - 24px)',

//         '& > .MuiStack-root': {
//             padding: '4px 8px'
//         },

//         ...(searchedTicker && {
//             height: 'fit-content'
//         })
//     }
// }));

// export const ItemsWrapper = styled(Box, {
//     shouldForwardProp: (prop) => prop !== 'scrollable' && prop !== 'isSidebarExpanded'
// })<{
//     scrollable: boolean;
//     isSidebarExpanded: boolean;
// }>(({ theme, scrollable, isSidebarExpanded }) => ({
//     display: 'flex',
//     flexDirection: 'column',
//     alignItems: 'center',
//     background: '#15171B',
//     padding: isSidebarExpanded ? '8px' : '0px',
//     paddingRight: scrollable || !isSidebarExpanded ? '0px' : '8px',
//     maxWidth: '360px',
//     overflow: 'auto',
//     borderBottomLeftRadius: '8px',
//     borderBottomRightRadius: '8px',
//     height: '100%',
//     position: 'relative',

//     ...newThemeScrollbarStyles(theme),

//     [theme.breakpoints.down(MOBILE_PHONE_ADAPTIVE_WIDTH)]: {
//         maxWidth: 'unset',
//         paddingRight: '8px'
//     }
// }));

// export const CategorySelectWrapper = styled(Box, {
//     shouldForwardProp: (prop) => prop !== 'isSubActive'
// })<{
//     isSubActive: boolean;
// }>(({ theme, isSubActive }) => ({
//     display: 'flex',
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     background: '#15171B',
//     padding: '8px',
//     fontWeight: 500,
//     overflow: 'hidden',
//     position: 'relative',

//     ...(!isSubActive ? { borderTopLeftRadius: '8px', borderTopRightRadius: '8px' } : {}),

//     [theme.breakpoints.down(900)]: {
//         gap: '8px'
//     },

//     [theme.breakpoints.down(MOBILE_PHONE_ADAPTIVE_WIDTH)]: {
//         ...(!isSubActive ? { borderTopLeftRadius: '0px', borderTopRightRadius: '0px' } : {})
//     }
// }));

// export const BreakoutOptionWrapper = styled(Box)(({ theme }) => ({
//     display: 'flex',
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     width: '100%',

//     '& > span': {
//         display: 'flex',
//         justifyContent: 'flex-end'
//     }
// }));

// export const ArrowWrapper = styled(Box, {
//     shouldForwardProp: (prop) => prop !== 'direction'
// })<{
//     direction: 'right' | 'left';
// }>(({ direction }) => ({
//     position: 'sticky',
//     width: 'auto',
//     height: '100%',
//     aspectRatio: '1',
//     borderRadius: '4px',
//     background: '#1D1F25',
//     right: direction === 'right' ? '0px' : 'calc(100% - 32px)',
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'center',
//     boxShadow: '0px 4px 24px 0px rgba(42, 43, 47, 0.15)',
//     cursor: 'pointer',
//     scrollBehavior: 'smooth',

//     '& > svg': {
//         rotate: direction === 'right' ? '0deg' : '180deg'
//     }
// }));
