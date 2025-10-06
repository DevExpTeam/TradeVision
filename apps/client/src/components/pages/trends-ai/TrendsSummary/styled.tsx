// import { styled } from '@mui/material/styles';
// import Box from '@mui/material/Box';

// export const TrendDataWrapper = styled(Box)(({ theme }) => ({
//     display: 'flex',
//     alignItems: 'center',
//     gap: '16px',
//     padding: '16px',
//     width: '100%',
//     // height: TRENDS_SECTION_HEIGHT,
//     background: '#15171B',
//     marginTop: '12px',
//     borderRadius: '6px',

//     '& > a': {
//         display: 'flex',
//         alignItems: 'center',
//         gap: '4px',
//         padding: '6px 12px',
//         borderRadius: '86px',
//         background: '#1D1F25',
//         transition: 'all .2s ease-in',
//         marginLeft: 'auto',

//         '&:hover': {
//             opacity: '0.8'
//         },

//         '& > .MuiTypography-caption': {
//             color: theme.palette.text.primary,
//             fontWeight: '500'
//         },

//         '& > svg': {
//             color: theme.palette.text.secondary,
//             rotate: '45deg'
//         }
//     }
// }));

// export const TrendDataRow = styled(Box, { shouldForwardProp: (prop) => prop !== 'direction' })<{
//     direction: 'up' | 'down';
// }>(({ theme, direction }) => ({
//     display: 'flex',
//     alignItems: 'center',

//     '& > .MuiTypography-body1': {
//         color: theme.palette.text.secondary,
//         fontSize: '16px',

//         '& > span': {
//             color: theme.palette.text.primary
//         }
//     },

//     '& > svg': {
//         marginLeft: '8px',
//         marginRight: '4px',
//         transform: `rotateX(${direction === 'up' ? '0deg' : '180deg'})`,
//         color: direction === 'up' ? '#1EB668' : '#FF2A2A'
//     }
// }));
