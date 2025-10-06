// import { styled } from '@mui/material/styles';
// import Box from '@mui/material/Box';
// import { Button } from '@mui/material';

// export const VideoSliderWrapper = styled(Box)(({ theme }) => ({
//     width: '100%',
//     marginTop: '40px',
//     zIndex: '1',
//     position: 'relative'
// }));

// export const Card = styled(Box)(({ theme }) => ({
//     display: 'flex',
//     flexDirection: 'column',
//     borderRadius: '24px',
//     padding: '12px',
//     border: '1px solid rgba(255, 255, 255, 0.25)',
//     position: 'relative',
//     transition: 'opacity .15s ease-in',
//     width: 'calc(100vw / 3.1) !important',
//     height: '100%',

//     '&:after': {
//         content: '""',
//         position: 'absolute',
//         width: '100%',
//         height: '100%',
//         zIndex: '2',
//         top: '0',
//         left: '0',
//         cursor: 'pointer'
//     },
//     '&:hover': {
//         opacity: '0.7',
//         cursor: 'pointer'
//     },
//     '& > img': {
//         borderRadius: '14px',
//         overflow: 'hidden',

//         width: '100%',
//         height: 'auto'
//     },
//     '& > svg': {
//         position: 'absolute',
//         top: '12px',
//         right: '12px'
//     },
//     [theme.breakpoints.down(835)]: {
//         width: 'calc(100vw / 2.25) !important',
//         height: '100%',
//         padding: '8px'
//     },
//     [theme.breakpoints.down(500)]: {
//         width: '100% !important',
//         height: '100%'
//     }
// }));

// export const CardWrapper = styled(Box)(({ theme }) => ({
//     padding: '0px 16px',
//     width: 'fit-content',

//     [theme.breakpoints.down(835)]: {
//         padding: '0px 6px'
//     },
//     [theme.breakpoints.down(500)]: {
//         padding: '0px 4px',
//         width: 'calc(100vw - 10%) !important'
//     }
// }));

// export const Arrow = styled(Box)<{ direction: 'left' | 'right' }>(({ theme, direction }) => ({
//     position: 'absolute',
//     right: direction === 'right' ? '32px' : 'unset',
//     left: direction === 'left' ? '32px' : 'unset',
//     top: '50%',
//     transform: 'translateY(-50%)',
//     width: '64px',
//     height: '64px',
//     borderRadius: '100%',
//     background: '#121214',
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'center',
//     cursor: 'pointer',
//     zIndex: '1',

//     '& > svg': {
//         rotate: direction === 'right' ? '270deg' : '90deg',
//         scale: '1.5'
//     },

//     [theme.breakpoints.down(835)]: {
//         display: 'none'
//     }
// }));

// export const VideoWrapper = styled(Box)(({ theme }) => ({
//     display: 'flex',
//     width: '100%',
//     height: '100%',
//     borderRadius: '14px',
//     overflow: 'hidden',
//     filter: 'grayscale(1)'
// }));

// export const ModalWrapper = styled(Box)(({ theme }) => ({
//     position: 'fixed',
//     top: '0',
//     left: '0',
//     width: '100vw',
//     height: '100vh',
//     background: 'rgba(17, 17, 18, 0.70)',
//     backdropFilter: 'blur(8px)',
//     zIndex: '1000',
//     display: 'flex',
//     alignItems: ' center',
//     justifyContent: 'center',

//     '& > iframe': {
//         maxWidth: '900px',
//         height: 'auto',
//         minHeight: '50%'
//     }
// }));

// export const CloseButton = styled(Button)(({ theme }) => ({
//     position: 'absolute',
//     top: '16px',
//     right: '16px',
//     width: '40px',
//     height: '40px',
//     minWidth: 'unset',
//     borderRadius: '100%',
//     border: '1px solid rgba(255, 255, 255, 0.25)',
//     padding: '0px',
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'center',
//     zIndex: '2'
// }));
