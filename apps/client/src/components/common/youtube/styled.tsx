// import { alpha, Box, styled } from '@mui/system';

// export const VideoContainer = styled(Box, { shouldForwardProp: (prop) => prop !== 'loading' })<{
//     loading: boolean;
// }>(({ theme, loading }) => ({
//     flex: 'none',
//     width: '420px',
//     height: '214px',

//     '& > div': {
//         height: '100%'
//     },

//     ...(loading && {
//         position: 'relative',
//         background: `linear-gradient(90deg, ${alpha(theme.palette.common.white, 0.05)}, ${alpha(
//             theme.palette.common.white,
//             0.15
//         )}, ${alpha(theme.palette.common.white, 0.2)}, ${alpha(theme.palette.common.white, 0.15)}, ${alpha(
//             theme.palette.common.white,
//             0.05
//         )})`,
//         backgroundSize: '800% 100%',
//         color: theme.palette.grey.A400,
//         animation: 'videoLoading 1.8s ease infinite',
//         animationFillMode: 'forwards',

//         '@keyframes videoLoading': {
//             from: {
//                 backgroundPosition: '0% 50%'
//             },
//             to: {
//                 backgroundPosition: '100% 50%'
//             }
//         },

//         '& .MuiSvgIcon-root': {
//             position: 'absolute',
//             top: '50%',
//             left: '50%',
//             transform: 'translate(-50%, -50%)'
//         }
//     }),

//     [theme.breakpoints.down(835)]: {
//         width: '100%',
//         height: 'auto'
//     }
// }));
