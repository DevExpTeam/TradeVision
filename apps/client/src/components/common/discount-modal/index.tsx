// import React, { useCallback, useEffect, useState } from 'react';
// import moment from 'moment';
// import { Button, Typography } from '@mui/material';
// import Link from 'next/link';

// import { useCountdownTimer } from '@optionswatch/client/hooks';
// import { ClientRoutes } from '@optionswatch/common';

// import { Modal } from '../../common/modal';
// import {
//     ButtonsWrapper,
//     MainContentWrapper,
//     TimeEntity,
//     TimerWrapper,
//     TimerContainer,
//     DiscountWrapper
// } from './styled';

// const localStorageKey = 'discount_modal_closed';

// export const DiscountModal = () => {
//     const [endDate, setEndDate] = useState(moment().tz('America/New_York').day(5).endOf('day'));
//     const countdownTime = useCountdownTimer(endDate, setEndDate, {
//         // 6 days 23 hours 59 minutes
//         amount: 7 * 24 * 60 - 1,
//         unit: 'minutes'
//     });

//     const discountModalClosedState = JSON.parse(
//         typeof window !== 'undefined' ? localStorage?.getItem(localStorageKey) ?? 'null' : 'null'
//     );
//     const [isDiscountModalVisible, setIsDiscountModalVisible] = useState(false);

//     useEffect(() => {
//         if (!discountModalClosedState) {
//             setIsDiscountModalVisible(true);
//         }
//     }, [discountModalClosedState]);

//     const onClose = useCallback(() => {
//         setIsDiscountModalVisible(false);
//         localStorage.setItem(localStorageKey, JSON.stringify(true));
//     }, [discountModalClosedState]);

//     return countdownTime && isDiscountModalVisible ? (
//         <Modal onClose={onClose} wrapperSx={{ zIndex: '10000' }} contentSx={{ background: '#22252C' }}>
//             <MainContentWrapper>
//                 <TimerContainer>
//                     <TimerWrapper>
//                         <TimeEntity>
//                             <Typography variant="h2">{countdownTime.days}</Typography>
//                             <Typography variant="caption">Days</Typography>
//                         </TimeEntity>
//                         <TimeEntity>
//                             <Typography variant="h2">:</Typography>
//                         </TimeEntity>
//                         <TimeEntity>
//                             <Typography variant="h2">{countdownTime.hours}</Typography>
//                             <Typography variant="caption">Hours</Typography>
//                         </TimeEntity>
//                         <TimeEntity>
//                             <Typography variant="h2">:</Typography>
//                         </TimeEntity>
//                         <TimeEntity>
//                             <Typography variant="h2">{countdownTime.minutes}</Typography>
//                             <Typography variant="caption">Mins</Typography>
//                         </TimeEntity>
//                     </TimerWrapper>
//                 </TimerContainer>

//                 <DiscountWrapper>
//                     <Typography variant="body1" className="line-through">
//                         $48.99
//                     </Typography>
//                     <Typography variant="body1" sx={{ flex: '1' }}>
//                         $19.99 / MONTH
//                     </Typography>
//                 </DiscountWrapper>
//                 <Typography variant="body2">Tax or VAT charges not included</Typography>
//                 <Button variant="discount" sx={{ maxWidth: '200px', margin: 'auto' }}>
//                     <Link href={ClientRoutes.SIGN_UP}>-60% Discount</Link>
//                 </Button>
//                 <ButtonsWrapper>
//                     <Link href={ClientRoutes.SIGN_UP}>
//                         <Button variant="primary">
//                             <Typography variant="caption">Explore offers</Typography>
//                         </Button>
//                     </Link>
//                 </ButtonsWrapper>
//             </MainContentWrapper>
//         </Modal>
//     ) : null;
// };
