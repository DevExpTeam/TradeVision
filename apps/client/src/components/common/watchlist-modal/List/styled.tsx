// import { styled } from '@mui/material/styles';
// import Box from '@mui/material/Box';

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
