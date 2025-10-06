// import { styled } from '@mui/material/styles';
// import Box from '@mui/material/Box';

// export const TableWrapper = styled(Box)(({ theme }) => ({
//     width: '800px',
//     borderRadius: '16px',
//     border: '1px solid rgba(255, 255, 255, 0.05)',
//     background: 'linear-gradient(131deg, #151517 8.72%, rgba(17, 17, 18, 0.00) 94.62%)',
//     backdropFilter: 'blur(12px)',
//     overflow: 'hidden',
//     position: 'relative',

//     '& thead': {
//         background: 'transparent !important',

//         '& .MuiTypography-body2': {
//             backgroundClip: 'unset',
//             WebkitBackgroundClip: 'unset',
//             WebkitTextFillColor: 'unset',
//             background: 'none',
//             color: '#AAADB7',
//             fontSize: '14px',
//             lineHeight: '20px'
//         }
//     },

//     '& th': {
//         cursor: 'initial !important',
//         width: '22%',

//         '&:hover': {
//             background: 'initial !important'
//         },
//         '&:first-of-type': {
//             width: '34%',

//             '& > .MuiBox-root': {
//                 justifyContent: 'flex-start'
//             }
//         },

//         '& > .MuiBox-root': {
//             justifyContent: 'flex-end'
//         }
//     },

//     '& tr': {
//         background: 'transparent',
//         cursor: 'initial !important',

//         '&:hover': {
//             background: 'initial !important'
//         },

//         '&:last-of-type': {
//             '& > td': {
//                 borderBottom: 'none !important'
//             }
//         }
//     },
//     '& th, & td': {
//         background: 'transparent',
//         backdropFilter: 'blur(12px)',
//         borderBottom: '1px solid rgba(255, 255, 255, 0.05) !important',
//         borderTop: 'none',
//         fontSize: '14px',
//         textAlign: 'end',

//         '&.Difference': {
//             background: '#1eb66833',

//             '&:hover': {
//                 background: '#1eb66833 !important'
//             }
//         },
//         '&:before': {
//             display: 'none'
//         }
//     },

//     [theme.breakpoints.down(600)]: {
//         '& table': {
//             tableLayout: 'fixed',
//             width: '100%',

//             '& thead th': {
//                 '&:first-of-type': {
//                     width: '28%'
//                 },
//                 '& .MuiTypography-root': {
//                     fontSize: '12px'
//                 },

//                 '&:nth-last-of-type(1)': {
//                     paddingRight: '0px'
//                 }
//             },

//             '& tbody td': {
//                 fontSize: '12px'
//             }
//         }
//     }
// }));

// export const SymbolCellWrapper = styled(Box)(({ theme }) => ({
//     display: 'flex',
//     alignItems: 'center',
//     gap: '6px'
// }));

// export const SymbolIconWrapper = styled(Box)(({ theme }) => ({
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'center',
//     width: '24px',
//     height: '24px',
//     borderRadius: '100%',
//     overflow: 'hidden',

//     '& > img': {
//         width: '100%',
//         height: '100%'
//     },

//     [theme.breakpoints.down(600)]: {
//         width: '16px',
//         height: '16px'
//     }
// }));

// export const TrendsThWrapper = styled(Box)(({ theme }) => ({
//     display: 'flex',
//     alignItems: 'center',
//     gap: '4px',
//     color: `${theme.palette.text.primary} !important`,

//     '& > svg': {
//         color: `${theme.palette.text.primary} !important`
//     }
// }));
