// import React, { useState, ReactNode, useEffect, CSSProperties } from 'react';
// import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
// import {
//     StyledDrawer,
//     TouchLineResponseBox,
//     TouchLine,
//     CloseBox,
//     StyledButton
// } from '../../common/mobile-popup/styled';
// import Box from '@mui/material/Box';

// interface MobilePopupProps {
//     open?: boolean;
//     onOpenChange?: (e: boolean) => void;
//     children?: ReactNode;
// }

// function MobilePopup(props: MobilePopupProps) {
//     const { open, onOpenChange, children } = props;
//     const [selfOpen, setSelfOpen] = useState(false);
//     const [startPageY, setStartPageY] = useState(0);
//     const [drawerStyel, setDrawerStyle] = useState<CSSProperties>();
//     const onCloseHandle = () => {
//         setSelfOpen(false);

//         if (onOpenChange) {
//             onOpenChange(false);
//         }
//     };
//     const onDragStartHandle = (e: React.TouchEvent<HTMLDivElement>) => {
//         const touch = e.targetTouches[0];

//         setStartPageY(touch.pageY);

//         document.addEventListener('touchmove', onDragMoveHandle, false);
//         document.addEventListener('touchend', onDragEndHandle, false);

//         e.stopPropagation();
//         e.nativeEvent.stopPropagation();
//     };
//     const onDragMoveHandle = (e: TouchEvent) => {
//         const touch = e.targetTouches[0];
//         const { pageY } = touch;

//         if (pageY < startPageY) {
//             return;
//         }

//         if (window.innerHeight - pageY > 30) {
//             setDrawerStyle({
//                 transform: `translateY(${pageY - startPageY}px) !important`
//             });
//         } else {
//             onCloseHandle();
//             setDrawerStyle(undefined);
//             document.removeEventListener('touchmove', onDragMoveHandle);
//             document.removeEventListener('touchend', onDragEndHandle);
//         }
//     };
//     const onDragEndHandle = (e: TouchEvent) => {
//         setDrawerStyle(undefined);
//         document.removeEventListener('touchmove', onDragMoveHandle);
//         document.removeEventListener('touchend', onDragEndHandle);
//     };

//     useEffect(() => {
//         setSelfOpen(!!open);
//     }, [open]);

//     return (
//         <StyledDrawer open={selfOpen} PaperProps={{ sx: drawerStyel }} anchor="bottom" onClose={onCloseHandle}>
//             <TouchLineResponseBox onTouchStart={onDragStartHandle}>
//                 <TouchLine />
//             </TouchLineResponseBox>

//             <CloseBox onClick={onCloseHandle}>
//                 <CloseRoundedIcon fontSize="inherit" />
//             </CloseBox>

//             <Box>{children}</Box>
//         </StyledDrawer>
//     );
// }

// export const PopupButton = StyledButton;

// export default MobilePopup;
