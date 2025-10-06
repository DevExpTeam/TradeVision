// import { styled } from '@mui/material/styles';
// import Box from '@mui/material/Box';
// import { Input } from '@mui/material';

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
//     },

//     [theme.breakpoints.down(835)]: {
//         flexDirection: 'column',
//         gap: '8px',
//         paddingTop: '0px',
//         width: '100%',
//         position: 'sticky',
//         top: '0px'
//     }
// }));

// export const TitleWrapper = styled(Box)(({ theme }) => ({
//     display: 'flex',
//     alignItems: 'baseline',
//     flex: '1',
//     overflow: 'hidden',
//     minWidth: '500px',
//     gap: '8px',

//     '& .MuiTypography-root': {
//         whiteSpace: 'nowrap',
//         textOverflow: 'ellipsis',
//         overflow: 'hidden',

//         '&.MuiTypography-h2': {
//             fontSize: '24px',
//             fontWeight: '600',
//             lineHeight: 'normal',
//             overflow: 'visible'
//         },
//         '&.MuiTypography-body2': {
//             color: theme.palette.text.secondary
//         }
//     },

//     [theme.breakpoints.down(835)]: {
//         gap: '4px',
//         maxWidth: '90%'
//     }
// }));

// export const ContentWrapper = styled(Box)(({ theme }) => ({
//     display: 'flex',
//     flexDirection: 'column',
//     gap: '4px',
//     width: '100%',

//     [theme.breakpoints.down(835)]: {
//         gap: '4px',
//         maxWidth: '100%'
//     }
// }));

// export const ContentRow = styled(Box)<{ isEditing?: boolean; disabled?: boolean }>(
//     ({ theme, isEditing, disabled = false }) => ({
//         display: 'flex',
//         alignItems: 'center',
//         justifyContent: 'flex-start',
//         gap: '12px',
//         width: '100%',
//         borderRadius: '8px',
//         background: '#22252C',
//         transition: 'opacity .15s ease-in',
//         padding: isEditing ? '6px 12px' : '12px',
//         height: '40px',
//         position: 'relative',
//         cursor: 'pointer',
//         userSelect: 'none',

//         '& > svg': {
//             '&.drag-action': {
//                 position: 'absolute',
//                 left: '-20px',
//                 cursor: 'grab',

//                 '&.active': {
//                     cursor: 'grabbing'
//                 }
//             }
//         },
//         '&:first-of-type': {
//             cursor: isEditing ? 'unset' : 'pointer'
//         },

//         '&:hover': {
//             opacity: isEditing || disabled ? 'unset' : '0.7'
//         },

//         '& .MuiTypography-body2': {
//             maxWidth: '70%',
//             whiteSpace: 'nowrap',
//             textOverflow: 'ellipsis',
//             overflow: 'hidden',
//             fontWeight: '500',
//             color: theme.palette.text[disabled ? 'secondary' : 'primary']
//         },

//         [theme.breakpoints.down(835)]: {
//             width: '100%',
//             position: 'relative',

//             '& > svg': {
//                 '&.drag-action': {
//                     display: 'none'
//                 }
//             }
//         }
//     })
// );

// export const ButtonsWrapper = styled(Box)<{ isEditing?: boolean }>(({ theme, isEditing }) => ({
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'flex-end',
//     gap: '12px',
//     flex: isEditing ? 'unset' : '1',

//     '& > .MuiButton-root': {
//         minWidth: 'unset',
//         padding: '0px',

//         '&:disabled': {
//             cursor: 'initial'
//         },
//         ...(isEditing && {
//             '&:hover': {
//                 opacity: '0.8'
//             },
//             '&:first-of-type': {
//                 '& .MuiTypography-caption': {
//                     color: theme.palette.primary.main,
//                     fontWeight: '500'
//                 }
//             },
//             '&:last-of-type': {
//                 '& .MuiTypography-caption': {
//                     color: theme.palette.text.secondary,
//                     fontWeight: '500'
//                 }
//             }
//         })
//     },

//     [theme.breakpoints.down(835)]: {
//         '& > .MuiButton-root': {
//             minWidth: 'unset',
//             padding: '0px 4px',
//             background: 'transparent'
//         },

//         ...(isEditing && {
//             zIndex: '20',
//             background: '#1D1F25',
//             position: 'fixed',
//             bottom: '0px',
//             left: '0px',
//             padding: '12px 16px',
//             gap: '8px',
//             justifyContent: 'center',
//             flexDirection: 'row-reverse',
//             width: '100%',
//             borderTop: '1px solid #292B32',

//             '& > .MuiButton-root': {
//                 width: 'fill-available',
//                 padding: '6px 12px',
//                 height: '40px',

//                 '&:first-of-type': {
//                     '& .MuiTypography-caption': {
//                         color: theme.palette.text.primary
//                     }
//                 },
//                 '&:last-of-type': {
//                     '& .MuiTypography-caption': {}
//                 }
//             }
//         })
//     }
// }));

// export const DeleteButtonsWrapper = styled(Box)(({ theme }) => ({
//     display: 'flex',
//     alignItems: 'center',
//     gap: '8px',

//     '& > .MuiButton-root': {
//         height: '40px',
//         whiteSpace: 'nowrap',

//         '&:first-of-type': {
//             width: '100px',
//             '& svg': {
//                 color: theme.palette.text.primary
//             }
//         },

//         '&:last-of-type': {
//             '& .MuiTypography-body2': {
//                 color: theme.palette.text.secondary
//             }
//         }
//     },

//     [theme.breakpoints.down(835)]: {
//         position: 'fixed',
//         bottom: '0px',
//         left: '0px',
//         padding: '12px 16px',
//         gap: '8px',
//         justifyContent: 'center',
//         flexDirection: 'row-reverse',
//         width: '100%',
//         borderTop: '1px solid #292B32',

//         '& > .MuiButton-root': {
//             width: 'fill-available !important',
//             padding: '6px 12px',
//             height: '40px'
//         }
//     }
// }));
