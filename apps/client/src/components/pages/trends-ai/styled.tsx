// import { styled } from '@mui/material/styles';
// import Box from '@mui/material/Box';
// import { newThemeScrollbarStyles } from '@optionswatch/client/theme/styles/scrollbar';
// import Link from 'next/link';
// import { MOBILE_PHONE_ADAPTIVE_WIDTH } from '@optionswatch/common';

// const DISCLAIMER_SECTION_HEIGHT = '140px';

// export const PageWrapper = styled(Box, { shouldForwardProp: (prop) => prop !== 'isSubActive' })<{
//     isSubActive: boolean;
// }>(({ theme, isSubActive }) => ({
//     display: 'flex',
//     flexDirection: 'column',
//     alignItems: 'flex-start',
//     justifyContent: 'flex-start',
//     width: `calc(100% + ${theme.spacing(4)} + ${theme.spacing(3)})`,
//     marginLeft: `-${theme.spacing(4)}`,
//     height: `calc(100% - ${isSubActive ? '0' : '64'}px)`,
//     maxHeight: `calc(100vh - 16px - ${isSubActive ? '0' : '64'}px)`,
//     position: 'relative',

//     ...newThemeScrollbarStyles(theme),

//     [theme.breakpoints.down(835)]: {
//         width: `calc(100% + 32px)`,
//         marginLeft: `-16px`,
//         marginTop: '0px'
//     },

//     [theme.breakpoints.down(MOBILE_PHONE_ADAPTIVE_WIDTH)]: {
//         height: `calc(100dvh - ${isSubActive ? '0' : '108'}px - 69px)`,
//         maxHeight: `calc(100dvh - ${isSubActive ? '0' : '108'}px - 69px)`,
//         width: 'calc(100% + 32px)',
//         marginLeft: '-16px',
//         marginTop: '0px'
//     }
// }));

// export const ContentWrapper = styled(Box)(({ theme }) => ({
//     display: 'flex',
//     flexDirection: 'column',
//     alignItems: 'flex-start',
//     justifyContent: 'flex-start',
//     padding: '16px 16px 0px 16px',
//     gap: '4px',
//     height: 'calc(100% - 56px)',
//     width: '100%',

//     ...newThemeScrollbarStyles(theme),

//     [theme.breakpoints.down(835)]: {
//         height: `calc(100% - 56px)`
//     },
//     [theme.breakpoints.down(MOBILE_PHONE_ADAPTIVE_WIDTH)]: {
//         padding: '0px 16px 8px 16px',
//         height: `calc(100% - 40px)`
//     }
// }));

// export const WidgetWrapper = styled(Box, {
//     shouldForwardProp: (prop) => prop !== 'expanded'
// })<{
//     expanded: boolean;
// }>(({ theme, expanded }) => ({
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     gap: expanded ? '4px' : '0px',
//     height: `calc(100% - ${DISCLAIMER_SECTION_HEIGHT})`,
//     width: '100%',

//     [theme.breakpoints.down(MOBILE_PHONE_ADAPTIVE_WIDTH)]: {
//         flexDirection: 'column-reverse',
//         height: `100%`,
//         gap: '2px'
//     }
// }));

// export const ChartWrapper = styled(Box, {
//     shouldForwardProp: (prop) => prop !== 'isSubActive' && prop !== 'isSidebarExpanded'
// })<{
//     isSubActive: boolean;
//     isSidebarExpanded: boolean;
// }>(({ theme, isSubActive, isSidebarExpanded }) => ({
//     display: 'flex',
//     flexDirection: 'column',
//     justifyContent: 'center',
//     transition: 'all .2s ease-in',
//     width: `calc(100% - ${isSidebarExpanded ? 360 : 0}px - 4px + ${isSidebarExpanded ? 0 : 4}px)`,
//     height: '100%',
//     background: '#15171B',
//     borderRadius: '6px',
//     position: 'relative',

//     '& .chart-container': {
//         whiteSpace: 'nowrap !important'
//     },
//     '& .chart-header': {
//         flexWrap: 'wrap',
//         gap: '8px',
//         paddingLeft: '36px'
//     },

//     '& > svg.logo': {
//         transition: 'all .2s ease-in',
//         position: 'absolute',
//         bottom: '70px',
//         zIndex: 100,
//         left: '40px',
//         transform: 'scale(1.5)'
//     },

//     [theme.breakpoints.down(900)]: {
//         width: `calc(100% - ${isSidebarExpanded ? 240 : 0}px - 4px + ${isSidebarExpanded ? 0 : 4}px)`,

//         '& > svg.logo': {
//             left: '10px',
//             transform: 'scale(1)'
//         }
//     },
//     [theme.breakpoints.down(MOBILE_PHONE_ADAPTIVE_WIDTH)]: {
//         width: `100%`,
//         borderRadius: '0px',

//         '& > svg': {
//             display: 'none'
//         },

//         '& .chart-header': {
//             flexDirection: 'row',
//             flexWrap: 'nowrap',
//             padding: '10px',
//             gap: '8px',

//             '& > .MuiBox-root': {
//                 '&:nth-of-type(1)': {
//                     display: 'none'
//                 }
//             },
//             '& > .trends-summary-wrapper': {
//                 width: ' 100%',

//                 '& .MuiTypography-body2': {
//                     fontSize: '12px',
//                     lineHeight: '18px'
//                 },

//                 '& > .MuiStack-root > svg': {
//                     display: 'none'
//                 }
//             }
//         },

//         ...(!isSubActive && {
//             borderTopLeftRadius: '8px',
//             borderTopRightRadius: '8px'
//         })
//     }
// }));

// export const DisclaimerWrapper = styled(Box)(({ theme }) => ({
//     display: 'flex',
//     padding: '16px',
//     width: '100%',
//     background: '#15171B',
//     borderRadius: '6px',
//     height: DISCLAIMER_SECTION_HEIGHT,
//     overflow: 'auto',

//     ...newThemeScrollbarStyles(theme),

//     '& > .MuiTypography-caption': {
//         lineHeight: '21px',
//         letterSpacing: '-0.1',
//         color: '#70727F'
//     },

//     '& > .MuiBox-root': {
//         marginTop: '0 !important'
//     },
//     [theme.breakpoints.down(MOBILE_PHONE_ADAPTIVE_WIDTH)]: {
//         display: 'none'
//     }
// }));

// export const ChartPredictionLinkWrapper = styled(Link)(({ theme }) => ({
//     display: 'flex',
//     flexDirection: 'column',
//     alignItems: 'center',
//     justifyContent: 'center',
//     width: '40px',
//     height: '40px',
//     borderRadius: '6px',
//     background: '#1e1f25',
//     transition: 'all .2s ease-in',
//     marginLeft: 'auto',

//     '&:hover': {
//         opacity: '0.8'
//     },
//     '& > svg': {
//         rotate: '45deg',
//         color: theme.palette.text.secondary
//     }
// }));

// export const ShrinkExpandButton = styled(Box, { shouldForwardProp: (prop) => prop !== 'expanded' })<{
//     expanded: boolean;
// }>(({ expanded }) => ({
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'center',
//     rotate: !expanded ? '270deg' : '90deg',
//     transition: 'all .2s ease-in',
//     cursor: 'pointer',
//     width: '32px',
//     height: '32px',
//     position: 'absolute',
//     top: '30px',
//     left: '0px',
//     zIndex: '10',

//     '&:hover': {
//         opacity: '0.8'
//     }
// }));
