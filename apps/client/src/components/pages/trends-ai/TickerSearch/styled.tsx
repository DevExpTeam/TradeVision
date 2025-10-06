// import { styled } from '@mui/material/styles';
// import Box from '@mui/material/Box';
// import { newThemeScrollbarStyles } from '@optionswatch/client/theme/styles/scrollbar';
// import { Input } from '@optionswatch/client/components/mui/input';
// import { MOBILE_PHONE_ADAPTIVE_WIDTH } from '@optionswatch/common';

// const INPUT_HEIGHT = '48px';

// export const InputWrapper = styled(Box)(({ theme }) => ({
//     display: 'flex',
//     gap: '8px',
//     alignItems: 'center',
//     width: '100%',
//     zIndex: '1000',
//     background: '#15171B',
//     borderTopLeftRadius: '8px',
//     borderTopRightRadius: '8px',
//     '& > .MuiBox-root.input-wrapper': {
//         width: '100%'
//     },

//     [theme.breakpoints.down(MOBILE_PHONE_ADAPTIVE_WIDTH)]: {
//         borderRadius: '8px'
//     }
// }));

// export const TickerInput = styled(Input)(({ theme }) => ({
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     padding: '12px 14px',
//     background: '#15171B',
//     borderTopLeftRadius: '8px',
//     borderTopRightRadius: '8px',
//     borderBottomLeftRadius: '0px',
//     borderBottomRightRadius: '0px',
//     fontSize: '14px',
//     fontWeight: '500',
//     lineHeight: '18px',
//     color: theme.palette.text.primary,
//     height: INPUT_HEIGHT,
//     borderBottom: '1px solid #1D1F25',

//     '& > svg, & > input::placeholder': {
//         transition: 'opacity .15s ease-in',
//         color: '#6C6E78',
//         opacity: '1'
//     },

//     '& > svg:nth-of-type(1)': {
//         color: theme.palette.text.primary
//     },

//     '&:hover': {
//         opacity: '0.8'
//     },

//     [theme.breakpoints.down(835)]: {
//         maxWidth: 'unset',
//         padding: '8px 12px'
//     },

//     [theme.breakpoints.down(MOBILE_PHONE_ADAPTIVE_WIDTH)]: {
//         borderBottom: 'none',
//         borderRadius: '8px'
//     }
// }));

// export const SearchPlaceholder = styled(Box, { shouldForwardProp: (prop) => prop !== 'active' })<{ active: boolean }>(
//     ({ theme, active }) => ({
//         display: 'flex',
//         alignItems: 'center',
//         gap: '6px',
//         width: '100%',
//         background: '#15171B',
//         borderBottom: 'none',
//         borderRadius: '8px',
//         borderBottomLeftRadius: '0px',
//         borderBottomRightRadius: '0px',
//         fontSize: '14px',
//         fontWeight: '500',
//         lineHeight: '18px',
//         color: active ? theme.palette.text.primary : '#6C6E78',
//         height: INPUT_HEIGHT,
//         minHeight: INPUT_HEIGHT,
//         maxWidth: 'unset',
//         padding: '8px 12px',

//         '& > svg': {
//             transition: 'opacity .15s ease-in',
//             color: '#6C6E78',
//             opacity: '1'
//         },

//         '& > svg:nth-of-type(1)': {
//             color: theme.palette.text.primary
//         },

//         '& > .MuiButtonBase-root': {
//             marginLeft: 'auto',
//             color: theme.palette.primary.main
//         }
//     })
// );

// export const SearchWrapper = styled(Box)(({ theme }) => ({
//     width: '100%',
//     height: `calc(100% - ${INPUT_HEIGHT})`,
//     position: 'absolute',
//     overflowY: 'auto',
//     backgroundColor: '#15171B',
//     borderRadius: '6px',
//     zIndex: '20',
//     display: 'flex',
//     flexDirection: 'column',
//     gap: '12px',
//     padding: '8px 12px',

//     ...newThemeScrollbarStyles(theme),

//     [theme.breakpoints.down(MOBILE_PHONE_ADAPTIVE_WIDTH)]: {
//         height: `calc(100dvh - ${INPUT_HEIGHT} - 100px - 44px - 16px)`,
//         width: 'calc(100% - 32px)',
//         marginTop: '2px'
//     }
// }));

// export const SearchRow = styled(Box)(({ theme }) => ({
//     display: 'flex',
//     alignItems: 'center',
//     cursor: 'pointer',
//     gap: '12px',
//     transition: 'all .15s ease-in',
//     background: '#15171B',

//     '&:hover': {
//         opacity: '0.8'
//     },

//     '& > .MuiTypography-caption': {
//         maxWidth: 'calc(100% - 12px - 68px)',
//         whiteSpace: 'nowrap',
//         overflow: 'hidden',
//         textOverflow: 'ellipsis',
//         color: theme.palette.text.primary
//     }
// }));

// export const TickerLabel = styled(Box)(({ theme }) => ({
//     display: 'flex',
//     justifyContent: 'center',
//     alignItems: 'center',
//     padding: '3px 12px',
//     background: '#1D1F24',
//     borderRadius: '5px',
//     width: '68px',
//     minWidth: '68px',

//     '& > .MuiTypography-caption': {
//         color: theme.palette.text.primary,
//         fontWeight: '500'
//     }
// }));

// export const EmptyResults = styled(Box)(({ theme }) => ({
//     display: 'flex',
//     flexDirection: 'column',
//     alignItems: 'center',
//     gap: '8px',
//     width: '100%',
//     height: '100%',
//     flex: '1',
//     justifyContent: 'center',

//     '& > svg': {
//         background: '#1D1F25',
//         borderRadius: '100%',
//         padding: '12px',
//         height: '48px',
//         width: '48px',
//         marginBottom: '8px'
//     },

//     '& > .MuiTypography-body1': {
//         fontWeight: '600',
//         fontSize: '20px'
//     },
//     '& > .MuiTypography-caption': {
//         color: theme.palette.text.secondary,
//         fontSize: '14px',
//         textAlign: 'center'
//     }
// }));

// export const HeaderWrapper = styled(Box)(({ theme }) => ({
//     display: 'flex',
//     width: 'calc(100% - 32px)',
//     flexDirection: 'column',
//     background: theme.palette.background.default,
//     paddingTop: '16px',
//     marginBottom: '16px',
//     gap: '8px',
//     zIndex: 5,

//     '& .MuiTypography-body2': {
//         color: theme.palette.text.secondary,

//         '& > span': {
//             color: theme.palette.text.primary
//         }
//     }
// }));
