// import { Box, Tooltip, Typography, useTheme } from '@mui/material';
// import { OptionSummaryType } from '@optionswatch/common';
// import LockRoundedIcon from '@mui/icons-material/LockRounded';

// interface DefaultSingleSummaryProps {
//     type: OptionSummaryType;
//     extraPadding?: boolean;
// }

// function DefaultSingleSummaryTitle({ type }: DefaultSingleSummaryProps) {
//     if (type === OptionSummaryType.CHANCE_OF_PROFIT) {
//         return (
//             <>
//                 <Typography sx={{ fontWeight: 600 }}> Paid Feature </Typography>
//                 Get access to <u> {type} </u> requires a paid account.
//             </>
//         );
//     }
//     return (
//         <>
//             <Typography sx={{ fontWeight: 600 }}> Sign up </Typography>
//             Access to <u> {type} </u> requires a registered account.
//         </>
//     );
// }

// export function DefaultSingleSummary({ type, extraPadding }: DefaultSingleSummaryProps) {
//     const theme = useTheme();
//     let defaultSubtitle = '';
//     switch (type) {
//         case OptionSummaryType.NET_CREDIT_OR_DEBIT:
//             defaultSubtitle = 'Net Amount';
//             break;
//         case OptionSummaryType.MAX_PROFIT:
//             defaultSubtitle = 'Max Profit';
//             break;
//         case OptionSummaryType.MAX_LOSS:
//             defaultSubtitle = 'Max Loss';
//             break;
//         case OptionSummaryType.BREAK_EVEN:
//             defaultSubtitle = 'Break Even \n (at expiration)';
//             break;
//         case OptionSummaryType.CHANCE_OF_PROFIT:
//             defaultSubtitle = 'Chance of Profit';
//             break;
//     }

//     return (
//         <>
//             <Tooltip title={<DefaultSingleSummaryTitle type={type} />} placement="left">
//                 <Box
//                     sx={{
//                         paddingTop: extraPadding ? 3 : 0,
//                         display: 'flex',
//                         flexDirection: 'column',
//                         alignItems: 'center',
//                         justifyContent: 'center',
//                         height: '80px',
//                         gap: '2px',
//                         cursor: 'pointer'
//                     }}
//                     textAlign={'center'}
//                 >
//                     <LockRoundedIcon
//                         sx={{
//                             color:
//                                 type === OptionSummaryType.CHANCE_OF_PROFIT
//                                     ? theme.palette.primary.main
//                                     : theme.palette.grey.A200
//                         }}
//                     />
//                     <Typography variant="caption" color={theme.palette.grey.A200}>
//                         {defaultSubtitle}
//                     </Typography>
//                 </Box>
//             </Tooltip>
//         </>
//     );
// }
