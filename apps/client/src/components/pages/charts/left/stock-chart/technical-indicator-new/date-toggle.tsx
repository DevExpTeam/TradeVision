// import { Menu, Slider, Typography, useTheme } from '@mui/material';
// import { Box } from '@mui/system';
// import { daysToExpirationAtom, expiryAtom, hydrateExpiryEAtom } from '@optionswatch/client/atom/visualizer';
// import { _indicatorSwitchAtom } from '@optionswatch/client/atom/visualizer/stocks';
// import { TechnicalIndicatorType } from '@optionswatch/common';
// import { getEasternTimeAfterDays } from '@optionswatch/utils';
// import { useAtom, useAtomValue } from 'jotai';
// import { useEffect, useRef, useState } from 'react';
// import { Tooltip } from '../../../../../mui/tooltip';

// const SUPPORT_INDICATORS = [TechnicalIndicatorType.GEX, TechnicalIndicatorType.SUPPORT_HISTORY];

// export const INDICATOR_DISABLED_TOOLTIP: {
//     [key in TechnicalIndicatorType]?: string;
// } = {
//     [TechnicalIndicatorType.GEX]: 'Insufficient Market Maker Positions (100K OI needed)'
// };

// export const DateToggle = () => {
//     const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);

//     const [selectedIndicators, setSelectedIndicators] = useAtom(_indicatorSwitchAtom);

//     const ref = useRef<HTMLButtonElement>(null);

//     const open = Boolean(anchorEl);

//     const theme = useTheme();

//     const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
//         setAnchorEl(ref.current);
//     };

//     const handleClose = () => {
//         setAnchorEl(null);
//     };

//     const [maxExpiry, setMaxExpiry] = useAtom(daysToExpirationAtom);
//     useAtomValue(hydrateExpiryEAtom);
//     const [expiry, setExpiry] = useAtom(expiryAtom);
//     const handleSliderChange = (event: Event, newValue: number | number[]) => {
//         setExpiry(newValue as number);
//         setValue(newValue as number);
//     };
//     const [value, setValue] = useState(maxExpiry);
//     useEffect(() => {
//         setValue(maxExpiry);
//     }, [maxExpiry]);

//     const dateTime = getEasternTimeAfterDays(value);
//     const date = dateTime.split(' ').slice(1, 3).join(' ');
//     const time = dateTime.split(' ').at(-1);

//     return (
//         <>
//             <Tooltip
//                 title={
//                     <>
//                         <Typography sx={{ fontSize: '12px', lineHeight: '18px' }}>
//                             See the option chart at a different point in time
//                         </Typography>
//                     </>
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
//                         color: '#ffffff'
//                     }}
//                 >
//                     Date Toggle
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
//                         padding: '16px',
//                         display: 'flex',
//                         flexDirection: 'column',
//                         gap: '12px'
//                     }
//                 }}
//             >
//                 <Typography color="">Option Chart Time</Typography>
//                 <Slider
//                     value={value}
//                     min={0}
//                     max={maxExpiry}
//                     marks={[
//                         { value: 0, label: 'Now' },
//                         { value: maxExpiry, label: 'Expiration' }
//                     ]}
//                     track={false}
//                     step={0.001}
//                     aria-label="Default"
//                     // valueLabelDisplay="auto"
//                     onChange={handleSliderChange}
//                     sx={{ marginX: '32px', width: 400 - 32 - 64 + 'px' }}
//                 />
//                 <div style={{ display: 'flex', justifyContent: 'space-between' }}>
//                     <span style={{ display: 'flex', gap: '8px' }}>
//                         <Typography
//                             sx={{ fontFamily: 'Rethink Sans', fontSize: '14px', color: theme.palette.text.secondary }}
//                         >
//                             Selected Time:
//                         </Typography>
//                         <Typography sx={{ fontFamily: 'Rethink Sans' }}>{date}</Typography>
//                     </span>
//                     <Typography sx={{ fontFamily: 'Rethink Sans' }}>
//                         {time} ({(maxExpiry - value).toFixed(0)}DTE)
//                     </Typography>
//                 </div>
//                 {/* <div style={{ display: 'flex', justifyContent: 'space-between' }}>
//                     <Typography>
//                         DATE :
//                         {maxExpiry != undefined && showExpiry != undefined
//                             ? showExpiry == 0
//                                 ? ' Now'
//                                 : showExpiry > 1.1
//                                 ? ` ${getEasternTimeAfterDays(showExpiry)}(${showExpiry.toFixed(1).toString()}d)`
//                                 : ` ${getEasternTimeAfterDays(showExpiry)}(${(showExpiry * 24).toFixed(0).toString()}h)`
//                             : '-'}
//                     </Typography>

//                     <Typography>
//                         Days to expiry :
//                         {maxExpiry != undefined && showExpiry != undefined
//                             ? showExpiry == maxExpiry
//                                 ? ' (At expiration)'
//                                 : maxExpiry - showExpiry > 1.1
//                                 ? ` (${(maxExpiry - showExpiry).toFixed(1).toString()}d remaining)`
//                                 : ` (${((maxExpiry - showExpiry) * 24).toFixed(0).toString()}h remaining)`
//                             : '-'}
//                     </Typography>
//                 </div> */}
//             </Menu>
//         </>
//     );
// };
