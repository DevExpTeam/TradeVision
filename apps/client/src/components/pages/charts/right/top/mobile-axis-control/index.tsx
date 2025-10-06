// import { Box } from '@mui/material';
// import { authSubscribedAtom } from '@optionswatch/client/atom/global';
// import { axisOverlayAtom } from '@optionswatch/client/atom/visualizer';
// // import StrikeAxisControl from '@optionswatch/client/components/pages/charts/left/strike-axis/control';
// import {
//     SetBtn,
//     SimulateIcon,
//     Wrapper
// } from '@optionswatch/client/components/pages/charts/right/top/mobile-axis-control/styled';
// import { AxisOverlayType } from '@optionswatch/common';
// import { useAtom, useAtomValue } from 'jotai';

// function MobileAxisControl() {
//     const [axisOverlay, setAxisOverlay] = useAtom(axisOverlayAtom);
//     const isSubActive = useAtomValue(authSubscribedAtom);
//     if (!isSubActive) return null;

//     return (
//         <Wrapper>
//             <SimulateIcon />
//             <SetBtn
//                 selected={axisOverlay === AxisOverlayType.OPEN_INTEREST}
//                 onClick={() => setAxisOverlay(AxisOverlayType.OPEN_INTEREST)}
//             >
//                 OI
//             </SetBtn>
//             <SetBtn
//                 selected={axisOverlay === AxisOverlayType.VOLUME}
//                 onClick={() => setAxisOverlay(AxisOverlayType.VOLUME)}
//             >
//                 Volume
//             </SetBtn>
//             <Box sx={{ marginLeft: '20px' }}>{/* <StrikeAxisControl /> */}</Box>
//         </Wrapper>
//     );
// }

// export default MobileAxisControl;
