// import { Menu, Slider, Typography } from '@mui/material';
// import { Box, useTheme } from '@mui/system';
// import { hydrateVolatilityEAtom, optionLegsAtom, volatilityAtom } from '@optionswatch/client/atom/visualizer';
// import { _indicatorSwitchAtom } from '@optionswatch/client/atom/visualizer/stocks';
// import { TechnicalIndicatorType } from '@optionswatch/common';
// import { calcAverageIV } from '@optionswatch/utils';
// import { useAtom, useAtomValue } from 'jotai';
// import { useEffect, useRef, useState } from 'react';
// import { authSubscribedAtom } from '../../../../../../atom/global/index';
// import { gexQAtom } from '../../../../../../atom/visualizer/shared/data';
// import { Tooltip } from '../../../../../mui/tooltip';

// const SUPPORT_INDICATORS = [TechnicalIndicatorType.GEX, TechnicalIndicatorType.SUPPORT_HISTORY];

// export const INDICATOR_DISABLED_TOOLTIP: {
//     [key in TechnicalIndicatorType]?: string;
// } = {
//     [TechnicalIndicatorType.GEX]: 'Insufficient Market Maker Positions (100K OI needed)'
// };

// export const VolatilityToggle = () => {
//     const gex = useAtomValue(gexQAtom);

//     const isSubscribed = useAtomValue(authSubscribedAtom);

//     const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);

//     const [selectedIndicators, setSelectedIndicators] = useAtom(_indicatorSwitchAtom);

//     const ref = useRef<HTMLButtonElement>(null);

//     const open = Boolean(anchorEl);

//     const theme = useTheme();

//     const disabled = !gex.data;

//     const tooltipTitle = INDICATOR_DISABLED_TOOLTIP[TechnicalIndicatorType.GEX];

//     const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
//         if (disabled) return;
//         setAnchorEl(ref.current);
//     };

//     const handleClose = () => {
//         setAnchorEl(null);
//     };

//     useEffect(() => {
//         if (gex.status !== 'pending' && disabled) {
//             setSelectedIndicators({
//                 ...selectedIndicators,
//                 [TechnicalIndicatorType.SUPPORT_HISTORY]: false,
//                 [TechnicalIndicatorType.GEX]: false
//             });
//         }
//     }, [disabled, gex.status]);
//     // const [maxExpiry, setMaxExpiry] = useAtom(daysToExpirationAtom);
//     // useAtomValue(hydrateExpiryEAtom);
//     // const [expiry, setExpiry] = useAtom(expiryAtom);

//     // const [showExpiry, setShowExpiry] = useState(maxExpiry);
//     // useEffect(() => {
//     //     setShowExpiry(maxExpiry);
//     // }, [maxExpiry]);
//     const [optionLegs, setOptionLegs] = useAtom(optionLegsAtom);
//     const [volatility, setVolatility] = useAtom(volatilityAtom);
//     useAtomValue(hydrateVolatilityEAtom);

//     if (!optionLegs) return;
//     const initialVolatility = calcAverageIV(optionLegs);

//     const handleSliderChange = (event: Event, newValue: number | number[]) => {
//         setVolatility(newValue as number);
//         // setShowExpiry(newValue as number);
//     };

//     return (
//         <>
//             <Tooltip
//                 title={
//                     disabled &&
//                     (isSubscribed ? (
//                         tooltipTitle
//                     ) : (
//                         <>
//                             <Typography
//                                 sx={{ fontSize: '12px', lineHeight: '18px', marginBottom: '4px', fontWeight: 600 }}
//                             >
//                                 Premium Feature
//                             </Typography>
//                             <Typography sx={{ fontSize: '12px', lineHeight: '18px' }}>
//                                 These features are available
//                                 <br />
//                                 for the premium plan
//                             </Typography>
//                         </>
//                     ))
//                 }
//             >
//                 <Box
//                     onClick={handleClick}
//                     ref={ref}
//                     sx={{
//                         display: 'flex',
//                         alignItems: 'center',
//                         height: '38px',
//                         borderBottom: '2px solid transparent',
//                         cursor: 'pointer',
//                         backgroundColor: 'red',
//                         ...(disabled ? { color: '#6C6E78', cursor: 'default' } : {})
//                     }}
//                 >
//                     Volatility Toggle{' '}
//                     {/* <Badge
//                         invisible={disabled || !SUPPORT_INDICATORS.some((indicator) => selectedIndicators[indicator])}
//                         variant="dot"
//                         sx={{
//                             '& .MuiBadge-badge': {
//                                 backgroundColor: '#1363FF'
//                             }
//                         }}
//                     >
//                         <ExpandMoreRounded />
//                     </Badge> */}
//                 </Box>
//             </Tooltip>

//             <Menu
//                 anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
//                 transformOrigin={{ vertical: 'bottom', horizontal: 'left' }}
//                 anchorEl={anchorEl}
//                 open={open}
//                 onClose={handleClose}
//                 slotProps={{
//                     paper: {
//                         sx: {
//                             marginTop: '8px'
//                         }
//                     }
//                 }}
//                 MenuListProps={{
//                     sx: {
//                         backgroundColor: '#1D1F25',
//                         width: '400px',
//                         padding: '16px'
//                     }
//                 }}
//             >
//                 {/* Slider and additional content */}
//                 <Box sx={{ padding: '16px' }}>
//                     <Slider
//                         value={volatility}
//                         min={initialVolatility / 10}
//                         max={(initialVolatility * 300 - 1) / 100}
//                         step={0.01}
//                         aria-label="Default"
//                         // valueLabelDisplay="auto"
//                         onChange={handleSliderChange}
//                     />
//                     <div style={{ display: 'flex', justifyContent: 'space-between' }}>
//                         <Typography>
//                             Volatility : {(volatility * 100).toFixed(2)}%
//                             {/* DATE :
//                             {maxExpiry != undefined && showExpiry != undefined
//                                 ? showExpiry == 0
//                                     ? ' Now'
//                                     : showExpiry > 1.1
//                                     ? ` ${getEasternTimeAfterDays(showExpiry)}(${showExpiry.toFixed(1).toString()}d)`
//                                     : ` ${getEasternTimeAfterDays(showExpiry)}(${(showExpiry * 24)
//                                           .toFixed(0)
//                                           .toString()}h)`
//                                 : '-'} */}
//                         </Typography>

//                         {/* <Typography>
//                             Days to expiry :
//                             {maxExpiry != undefined && showExpiry != undefined
//                                 ? showExpiry == maxExpiry
//                                     ? ' (At expiration)'
//                                     : maxExpiry - showExpiry > 1.1
//                                     ? ` (${(maxExpiry - showExpiry).toFixed(1).toString()}d remaining)`
//                                     : ` (${((maxExpiry - showExpiry) * 24).toFixed(0).toString()}h remaining)`
//                                 : '-'}
//                         </Typography> */}
//                     </div>
//                 </Box>
//             </Menu>
//         </>
//     );
// };
