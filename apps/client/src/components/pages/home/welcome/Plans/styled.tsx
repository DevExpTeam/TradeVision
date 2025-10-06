// import { styled } from '@mui/material/styles';
// import Box from '@mui/material/Box';
// import { Card } from '@optionswatch/client/components/common/card';

// const mobilePlansSize = 650;

// export const CardWrapper = styled(Card)(({ theme }) => ({
//     alignItems: 'center',
//     padding: '32px 24px',
//     zIndex: '12',
//     minWidth: '408px',

//     '& .MuiTypography-root': {
//         textAlign: 'start',
//         zIndex: '1',
//         fontFamily: 'Rethink Sans, sans-serif',

//         '&.MuiTypography-body1': {
//             fontWeight: '600',
//             lineHeight: '24px',
//             color: theme.palette.text.primary
//         },
//         '&.MuiTypography-h2': {
//             fontSize: '72px',
//             fontWeight: '600',
//             lineHeight: '80px',
//             color: theme.palette.text.secondary,
//             background: 'linear-gradient(93deg, #FFF 9.91%, rgba(255, 255, 255, 0.00) 189.06%)',
//             backgroundClip: 'text',
//             webkitBackgroundClip: 'text',
//             webkitTextFillColor: 'transparent',
//             display: 'flex',
//             alignItems: 'baseline',

//             '& > span': {
//                 fontSize: '32px',
//                 lineHeight: 'normal',

//                 '&.per-month': {
//                     color: theme.palette.text.secondary,
//                     fontSize: '16px',
//                     fontWeight: '400',
//                     lineHeight: '24px',
//                     whiteSpace: 'break-spaces'
//                 }
//             }
//         },
//         '&.MuiTypography-body2': {
//             fontFamily: 'Rethink Sans, sans-serif',
//             fontSize: '16px',
//             lineHeight: '24px',
//             color: theme.palette.text.secondary
//         }
//     },

//     '& > a': {
//         width: '100%',
//         '& > .MuiButton-root': {
//             margin: '24px 0',
//             width: '100%',
//             padding: '14px 16px',
//             zIndex: '1'
//         }
//     },

//     [theme.breakpoints.down(835)]: {
//         padding: '32px 16px',
//         minWidth: '287px',

//         '& .MuiTypography-root': {
//             '&.MuiTypography-body1': {
//                 fontSize: '16px'
//             },
//             '&.MuiTypography-h2': {
//                 margin: '24px 0 16px 0',
//                 fontSize: '48px',
//                 lineHeight: '48px',

//                 '& > span': {
//                     fontSize: '14px',
//                     lineHeight: '21px',

//                     '&.per-month': {
//                         fontSize: '14px',
//                         lineHeight: '21px'
//                     }
//                 }
//             },
//             '&.MuiTypography-body2': {
//                 fontSize: '14px',
//                 lineHeight: '21px'
//             }
//         },
//         '& > a': {
//             '& > .MuiButton-root': {
//                 margin: '32px 0',
//                 padding: '14px 16px !important',
//                 fontSize: '14px'
//             }
//         }
//     },
//     [theme.breakpoints.down(mobilePlansSize)]: {
//         minWidth: 'unset',
//         width: '287px',
//         padding: '32px 16px',

//         '& .MuiTypography-root': {
//             '&.MuiTypography-body1': {
//                 fontSize: '16px',
//                 lineHeight: '16px'
//             },
//             '&.MuiTypography-h2': {
//                 margin: '24px 0 16px 0',
//                 fontSize: '48px',
//                 lineHeight: '48px',
//                 background: 'linear-gradient(93deg, #FFF 9.91%, rgba(255, 255, 255, 0.00) 189.06%)',
//                 backgroundClip: 'text',
//                 WebkitBackgroundClip: 'text',
//                 WebkitTextFillColor: 'transparent',

//                 '& > span': {
//                     fontSize: '14px',
//                     lineHeight: '21px'
//                 }
//             },
//             '&.MuiTypography-body2': {
//                 fontSize: '14px',
//                 lineHeight: '21px'
//             }
//         }
//     }
// }));

// export const FeaturesWrapper = styled(Box)(({ theme }) => ({
//     display: 'flex',
//     flexDirection: 'column',
//     gap: '16px',
//     alignSelf: 'flex-start',
//     zIndex: '1'
// }));

// export const FeatureRow = styled(Box)(({ theme }) => ({
//     display: 'flex',
//     gap: '12px',
//     alignItems: 'center'
// }));

// export const PlansWrapper = styled(Box)(({ theme }) => ({
//     display: 'flex',
//     gap: '32px',
//     alignItems: 'center',
//     justifyContent: 'center',
//     marginTop: '48px',
//     zIndex: '2',

//     [theme.breakpoints.down(835)]: {
//         marginTop: '32px',
//         gap: '12px'
//     },

//     [theme.breakpoints.down(mobilePlansSize)]: {
//         display: 'block',

//         '& .alice-carousel__stage-item': {
//             marginRight: '10px'
//         }
//     }
// }));
