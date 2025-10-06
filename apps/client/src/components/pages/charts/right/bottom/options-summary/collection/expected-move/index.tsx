// import InfoIcon from '@mui/icons-material/Info';
// import { Box, Tooltip, Typography, useTheme } from '@mui/material';
// import ExpectedMoveSelect from './select';

// export function ExpectedMove() {
//     const theme = useTheme();
//     const subtitle = 'Expected Move';
//     const tooltip = (
//         <>
//             <Typography sx={{ fontWeight: 600 }}>{subtitle}</Typography>
//             <Typography variant="caption" display="block">
//                 <strong>68% / 85%</strong> of the time, the stock price will be within the{' '}
//                 <span style={{ backgroundColor: theme.palette.primary.main, fontWeight: 600 }}>shaded area</span>{' '}
//                 (market forecast).
//             </Typography>
//         </>
//     );

//     return (
//         <Box sx={{ paddingBottom: 1 }}>
//             <Box sx={{ textAlign: 'end', paddingTop: 0.2, paddingRight: 0.2 }}>
//                 <Tooltip title={tooltip} placement="left-start">
//                     <InfoIcon
//                         sx={{
//                             cursor: 'pointer',
//                             fontSize: 18,
//                             color: theme.palette.grey.A200
//                         }}
//                     />
//                 </Tooltip>
//             </Box>

//             <Box sx={{ textAlign: 'center' }}>
//                 <ExpectedMoveSelect />
//                 <Typography variant="caption" color={theme.palette.grey.A200}>
//                     {subtitle}
//                 </Typography>
//             </Box>
//         </Box>
//     );
// }
