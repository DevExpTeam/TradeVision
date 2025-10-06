// import AddchartIcon from '@mui/icons-material/Addchart';
// import { Popper } from '@mui/material';
// import Button from '@mui/material/Button';
// import { useTheme } from '@mui/material/styles';
// import { trendsAvailableAtom } from '@optionswatch/client/atom/visualizer';
// import { indicatorSwitchAtom } from '@optionswatch/client/atom/visualizer/stocks';
// import { RangeBox } from '@optionswatch/client/components/pages/charts/left/stock-chart/styled';
// import { Colors } from '@optionswatch/client/types/mui';
// import { INDICATOR_COLOR_DISPLAY_NAME, TechnicalIndicatorType } from '@optionswatch/common';
// import { useAtom, useAtomValue } from 'jotai';
// import { useState } from 'react';

// export function SingleTechnicalIndicatorSelect() {
//     const [selectedIndicator, setSelectedIndicator] = useAtom(indicatorSwitchAtom);
//     const isTrendsAvailable = useAtomValue(trendsAvailableAtom);
//     const theme = useTheme();
//     const availableIndicatorArray = [
//         TechnicalIndicatorType.TREND,
//         TechnicalIndicatorType.SMA_20,
//         TechnicalIndicatorType.SMA_50,
//         TechnicalIndicatorType.SMA_150,
//         TechnicalIndicatorType.SMA_200,
//         TechnicalIndicatorType.BB,
//         TechnicalIndicatorType.RSI,
//         TechnicalIndicatorType.SUPPORT_HISTORY
//     ];

//     return (
//         <RangeBox>
//             {availableIndicatorArray.map((indicator, index) => {
//                 const { color, displayName } = INDICATOR_COLOR_DISPLAY_NAME[indicator];
//                 const isSelected = selectedIndicator[indicator] ?? false;
//                 const paddingExceptForLast = index === availableIndicatorArray.length - 1 ? 0 : 1;
//                 const hexColor =
//                     color === 'main' ? theme.palette.primary.main : theme.palette.colors[color as keyof Colors];
//                 const disabled = !isTrendsAvailable && indicator === TechnicalIndicatorType.TREND;
//                 return (
//                     <Button
//                         key={indicator}
//                         disabled={disabled}
//                         sx={{
//                             marginRight: paddingExceptForLast,
//                             ...(!isSelected && {
//                                 backgroundColor: theme.palette.background.paper,
//                                 fontWeight: 600,

//                                 '&:hover': {
//                                     border: `1px solid ${hexColor}`
//                                 }
//                             }),
//                             ...(isSelected && {
//                                 color: theme.palette.background.paper,

//                                 backgroundColor: hexColor,

//                                 '&:hover': {
//                                     backgroundColor: hexColor
//                                 }
//                             })
//                         }}
//                         onClick={() => setSelectedIndicator(indicator)}
//                         variant={'ghost'}
//                         size={'small'}
//                     >
//                         {displayName}
//                     </Button>
//                 );
//             })}
//         </RangeBox>
//     );
// }

// function TechnicalIndicatorSelect() {
//     const theme = useTheme();
//     const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
//     const [isSelected, setIsSelected] = useState<boolean>(false);
//     const handleClick = (event: React.MouseEvent<HTMLElement>) => {
//         setIsSelected(!isSelected);
//         setAnchorEl(anchorEl ? null : event.currentTarget);
//     };
//     const open = Boolean(anchorEl);
//     const id = open ? 'tech-ind' : undefined;
//     return (
//         <>
//             <Button
//                 aria-describedby={id}
//                 onClick={handleClick}
//                 sx={{
//                     padding: 0,
//                     height: '35px',
//                     backgroundColor: theme.palette.background.paper,
//                     opacity: isSelected ? 0.3 : 1
//                 }}
//             >
//                 <AddchartIcon sx={{ fontSize: '35px', py: 0.6, color: '#6C6E78' }} />
//             </Button>
//             <Popper
//                 id={id}
//                 open={open}
//                 anchorEl={anchorEl}
//                 placement={'bottom-end'}
//                 sx={{
//                     zIndex: 1001,
//                     p: 2,
//                     backgroundColor: theme.palette.background.paper,
//                     borderRadius: 2
//                 }}
//             >
//                 <SingleTechnicalIndicatorSelect />
//             </Popper>
//         </>
//     );
// }

// export default TechnicalIndicatorSelect;
