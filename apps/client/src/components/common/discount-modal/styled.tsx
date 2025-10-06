// import { styled } from '@mui/material/styles';
// import Box from '@mui/material/Box';

// export const TimerContainer = styled(Box)(({ theme }) => ({
//     width: 'calc(100% + 48px)',
//     marginLeft: '-24px',
//     minHeight: '235px',
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'center',
//     background: 'linear-gradient(180deg, #111112 0%, #22252C 100%)',

//     [theme.breakpoints.down(835)]: {
//         marginTop: '24px',
//         marginLeft: '0px',
//         width: '100%',
//         height: 'auto',
//         minHeight: 'unset',
//         borderRadius: '10px'
//     }
// }));

// export const MainContentWrapper = styled(Box)(({ theme }) => ({
//     display: 'flex',
//     flexDirection: 'column',
//     gap: '8px',
//     minWidth: '550px',
//     maxWidth: '550px',

//     '& > .MuiTypography-body2': {
//         color: theme.palette.text.secondary,
//         fontSize: '12px',
//         textAlign: 'center',
//         marginTop: '-24px',
//         marginBottom: '32px'
//     },

//     [theme.breakpoints.down(835)]: {
//         marginBottom: '52px',
//         minWidth: 'unset',
//         maxWidth: 'unset',

//         '& > .MuiTypography-body2': {
//             fontSize: '12px',
//             lineHeight: '18px'
//         }
//     }
// }));

// export const TitleWrapper = styled(Box)(({ theme }) => ({
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'center',
//     gap: '12px',
//     zIndex: '1',
//     width: 'calc(100% + 48px)',
//     marginLeft: '-24px',
//     background: 'linear-gradient(90deg, #FF303B 0%, #FF9000 100%)',
//     padding: '12px 24px',

//     '& > .MuiTypography-h2': {
//         fontWeight: '600',
//         lineHeight: '32px'
//     }
// }));

// export const TimerWrapper = styled(Box)(({ theme }) => ({
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'center',
//     gap: '12px',
//     width: '100%',
//     height: '235px',

//     backgroundImage: 'url(/images/elipse-countdown-timer.svg)',
//     backgroundRepeat: 'no-repeat',
//     backgroundPosition: '50%'
// }));

// export const TimeEntity = styled(Box)(({ theme }) => ({
//     display: 'flex',
//     flexDirection: 'column',

//     '& > .MuiTypography-h2': {
//         fontSize: '56px',
//         fontWeight: '600',
//         lineHeight: '56px',
//         background: 'linear-gradient(180deg, #FFF 0%, #1D1F25 121.87%)',
//         backgroundClip: 'text',
//         WebkitBackgroundClip: 'text',
//         WebkitTextFillColor: 'transparent'
//     },

//     '& > .MuiTypography-caption': {
//         lineHeight: '18px',
//         color: theme.palette.text.secondary
//     }
// }));

// export const ButtonsWrapper = styled(Box)(({ theme }) => ({
//     display: 'flex',
//     gap: '12px',
//     marginTop: '25px',
//     justifyContent: 'center',

//     '& .MuiButton-root': {
//         transition: 'all .15s ease-in',
//         padding: '6px 12px',
//         borderRadius: '58px',
//         height: '40px',
//         width: '200px',

//         '& > .MuiTypography-caption': {
//             fontSize: '18px',
//             fontWeight: '600',
//             lineHeight: '20px'
//         },

//         '&:hover': {
//             opacity: '0.8'
//         }
//     },

//     [theme.breakpoints.down(835)]: {
//         position: 'fixed',
//         bottom: '16px',
//         width: 'calc(100% - 32px)',

//         '& > a': {
//             width: '100%',

//             '& > .MuiButton-root': {
//                 flex: '1',
//                 width: '100%',

//                 '& > .MuiTypography-caption': {
//                     fontWeight: '500',
//                     lineHeight: '20px'
//                 }
//             }
//         }
//     }
// }));

// export const DiscountWrapper = styled(Box)(({ theme }) => ({
//     display: 'flex',
//     alignItems: 'center',
//     gap: '12px',
//     marginBottom: '32px',
//     marginTop: '32px',
//     justifyContent: 'center',
//     width: '100%',

//     '& .MuiTypography-body1': {
//         fontSize: '24px',
//         fontWeight: 700,
//         textShadow: '0px 4px 4px rgba(0, 0, 0, 0.25)',
//         background: 'linear-gradient(90deg, #FF303B 0%, #764AFF 100%)',
//         backgroundClip: 'text',
//         WebkitBackgroundClip: 'text',
//         WebkitTextFillColor: 'transparent',
//         position: 'relative',
//         flex: 'unset',

//         '&.line-through': {
//             '&:after': {
//                 content: '""',
//                 position: 'absolute',
//                 top: '50%',
//                 left: '-4px',
//                 transform: 'translateY(-50%)',
//                 width: 'calc(100% + 8px)',
//                 height: '2px',
//                 borderRadius: '2px',
//                 background: theme.palette.common.white
//             }
//         }
//     },

//     [theme.breakpoints.down(835)]: {
//         gap: '8px',
//         marginBottom: '24px',
//         marginTop: '24px',
//         flexWrap: 'wrap',
//         alignItems: 'center',
//         justifyContent: 'center',

//         '& .MuiTypography-body1': {
//             fontSize: '18px'
//         },

//         '& > .MuiButton-primary': {
//             minWidth: '100%',
//             flex: '1'
//         }
//     }
// }));
