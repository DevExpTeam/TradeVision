// import { styled } from '@mui/material/styles';
// import Box from '@mui/material/Box';

// export const HelpBtn = styled(Box)(({ theme }) => ({
//     width: 32,
//     height: 32,
//     borderRadius: 16,
//     background: theme.palette.background.paper,
//     fontSize: 20,
//     color: theme.palette.primary.main,
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'center',
//     flex: 'none'
// }));

// export const HelpWrapper = styled(Box)(({ theme }) => ({
//     padding: theme.spacing(2),
//     maxHeight: '90vh',
//     overflowY: 'scroll'
// }));

// export const TabsNavBox = styled(Box)({
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'center'
// });

// export const TabsNav = styled(Box, { shouldForwardProp: (prop) => prop !== 'active' })<{ active: boolean }>(
//     ({ theme, active }) => ({
//         display: 'flex',
//         alignItems: 'center',
//         justifyContent: 'center',
//         height: 32,
//         borderRadius: 16,
//         padding: theme.spacing(0, 1),
//         margin: theme.spacing(1),
//         ...theme.typography.body2,
//         fontWeight: 600,

//         ...(active && {
//             background: theme.palette.primary.main
//         }),

//         '& .MuiSvgIcon-root': {
//             marginRight: theme.spacing(0.5)
//         }
//     })
// );

// export const TabsPanel = styled(Box, { shouldForwardProp: (prop) => prop !== 'show' })<{ show: boolean }>(
//     ({ theme, show }) => ({
//         paddingTop: theme.spacing(1.25),
//         display: 'none',

//         ...(show && {
//             display: 'block'
//         })
//     })
// );

// export const GlossaryTitle = styled(Box)(({ theme }) => ({
//     display: 'flex',
//     alignItems: 'flex-end',
//     justifyContent: 'space-between',
//     color: theme.palette.common.white,
//     ...theme.typography.body2,
//     fontWeight: 600,
//     marginBottom: theme.spacing(0.5)
// }));

// export const TickerSearchSimulate = styled(Box)(({ theme }) => ({
//     height: 32,
//     border: `1px solid ${theme.palette.common.white}`,
//     borderRadius: 16,
//     padding: theme.spacing(0, 1.5),
//     ...theme.typography.body2,
//     fontWeight: 600,
//     lineHeight: '30px'
// }));

// export const Explain = styled(Box)(({ theme }) => ({
//     ...theme.typography.body2,
//     color: theme.palette.grey.A400,
//     fontWeight: 500
// }));

// export const VideoTitle = styled(Box)(({ theme }) => ({
//     display: 'flex',
//     alignItems: 'center',
//     color: theme.palette.common.white,
//     ...theme.typography.body1,
//     fontWeight: 600,
//     marginBottom: theme.spacing(2)
// }));

// export const VideoBox = styled(Box)(({ theme }) => ({
//     minHeight: 120,
//     marginBottom: theme.spacing(2)
// }));

// export const PopTitle = styled(Box)(({ theme }) => ({
//     ...theme.typography.caption,
//     color: theme.palette.grey.A400,
//     fontWeight: 500
// }));

// export const PopValue = styled(Box, { shouldForwardProp: (prop) => prop !== 'value' })<{ value: string }>(
//     ({ theme, value }) => ({
//         ...theme.typography.caption,
//         fontWeight: 600,

//         ...(parseInt(value, 10) < 50 && {
//             color: theme.palette.error.main
//         }),

//         ...(parseInt(value, 10) >= 50 && {
//             color: theme.palette.success.main
//         })
//     })
// );
