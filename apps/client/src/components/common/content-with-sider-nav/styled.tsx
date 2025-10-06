// import { styled, alpha } from '@mui/material/styles';
// import Box from '@mui/material/Box';
// import Divider from '@mui/material/Divider';

// export const ContentWrapper = styled(Box)(({ theme }) => ({
//     display: 'flex',
//     flexDirection: 'row',
//     alignItems: 'flex-start',
//     justifyContent: 'flex-start'
//     // paddingTop: theme.spacing(2)
// }));

// export const LoadingWrapper = styled(Box)(({ theme }) => ({
//     display: 'flex',
//     flexDirection: 'column',
//     alignItems: 'center',
//     justifyContent: 'center',
//     padding: theme.spacing(6, 0)
// }));

// export const NavWrapper = styled(Box)(({ theme }) => ({
//     width: 256,
//     height: '100%',
//     flex: 'none',
//     position: 'sticky',
//     top: theme.size.header.height,
//     // paddingTop: theme.spacing(2),

//     [theme.breakpoints.down(1099)]: {
//         display: 'none'
//     }
// }));

// export const Nav = styled(Box, { shouldForwardProp: (prop) => prop !== 'active' })<{
//     active: boolean;
// }>(({ theme, active }) => ({
//     padding: theme.spacing(0, 3, 0, 0),
//     height: 32,
//     lineHeight: 1,
//     display: 'flex',
//     alignItems: 'center',
//     marginBottom: theme.spacing(3),
//     cursor: 'pointer',

//     '& sub': {
//         width: 32,
//         height: 32,
//         display: 'flex',
//         alignItems: 'center',
//         justifyContent: 'center',
//         backgroundColor: alpha(theme.palette.primary.main, 0.2),
//         borderRadius: 16,
//         flexShrink: 0,
//         marginRight: theme.spacing(2),

//         '& b': {
//             width: 24,
//             height: 24,
//             borderRadius: 12,
//             color: theme.palette.grey.A200,
//             fontSize: 12,
//             lineHeight: '24px',
//             textAlign: 'center',
//             backgroundColor: alpha(theme.palette.primary.main, 0.5),
//             transition: 'all 200ms ease-in',

//             ...(active && {
//                 color: theme.palette.common.white,
//                 backgroundColor: alpha(theme.palette.primary.main, 1)
//             })
//         }
//     },

//     '& span': {
//         whiteSpace: 'nowrap',
//         overflow: 'hidden',
//         textOverflow: 'ellipsis',
//         fontSize: 14,
//         fontWeight: theme.typography.fontWeightBold,
//         color: theme.palette.grey.A200,
//         transition: 'all 200ms ease-in',

//         ...(active && {
//             color: theme.palette.common.white
//         })
//     },

//     '&:hover': {
//         '& sub': {
//             '& b': {
//                 color: theme.palette.common.white,
//                 backgroundColor: alpha(theme.palette.primary.main, 1)
//             }
//         },

//         '& span': {
//             color: theme.palette.common.white
//         }
//     }
// }));

// export const StyledDivider = styled(Divider)(({ theme }) => ({
//     [theme.breakpoints.down(1099)]: {
//         display: 'none'
//     }
// }));

// export const ContentContainer = styled(Box)(({ theme }) => ({
//     paddingLeft: theme.spacing(4),
//     flex: 'auto',
//     position: 'relative',
//     paddingTop: theme.spacing(2),
//     height: '100vh',
//     overflowY: 'auto',
//     '&::-webkit-scrollbar': {
//         width: 10
//     },
//     '&::-webkit-scrollbar-thumb': {
//         backgroundColor: theme.palette.background.paper,
//         borderRadius: 5
//     },
//     [theme.breakpoints.down(1099)]: {
//         paddingLeft: 0
//     }
// }));
