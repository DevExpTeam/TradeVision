// import React, { useCallback, useEffect, useState } from 'react';
// import moment from 'moment';
// import { Button, Typography } from '@mui/material';
// import Link from 'next/link';

// import { Modal } from '../../common/modal';
// import { ButtonsWrapper, MainContentWrapper, TimeEntity, TimerWrapper, TitleWrapper, TimerContainer } from './styled';
// import { useCountdownTimer } from '@optionswatch/client/hooks';

// const endDate = moment('2024-04-16');

// export const SubscribeModal = () => {
//     const countdownTime = useCountdownTimer(endDate);
//     const isLastChanceToSubscribeModalClosedState = JSON.parse(
//         localStorage.getItem('subscribe_modal_closed') ?? 'null'
//     );
//     const [isSubscribeModalVisible, setIsSubscribeModalVisible] = useState(false);

//     useEffect(() => {
//         const hoursToEndDateLeft = moment(endDate).diff(moment(), 'hours');
//         if (
//             !isLastChanceToSubscribeModalClosedState ||
//             (!isLastChanceToSubscribeModalClosedState?.last && hoursToEndDateLeft < 24)
//         ) {
//             setIsSubscribeModalVisible(true);
//         }
//     }, [isLastChanceToSubscribeModalClosedState]);

//     const onClose = useCallback(() => {
//         setIsSubscribeModalVisible(false);
//         localStorage.setItem(
//             'subscribe_modal_closed',
//             JSON.stringify({ first: true, last: !!isLastChanceToSubscribeModalClosedState })
//         );
//     }, [isLastChanceToSubscribeModalClosedState]);

//     return countdownTime && isSubscribeModalVisible ? (
//         <Modal
//             onClose={onClose}
//             wrapperSx={{ zIndex: '10000' }}
//             contentSx={{ maxWidth: '550px', background: '#22252C' }}
//         >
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

//                 <TitleWrapper>
//                     <Typography variant="h2">Founder Tier Farewell 👋🏻 🥲</Typography>
//                 </TitleWrapper>
//                 <Typography variant="body2">
//                     {`With the launch of Smart Money Trades, we will be saying goodbye to the Founders Tier. We have been offering Founders Tier at a special rate, allowing early adopters like you to enjoy premium features at an unbeatable price.`}
//                     <br />
//                     <br />
//                     {`By joining now, you will have access to Smart Money Trades & upcoming features at the current $19.99 rate.`}
//                 </Typography>

//                 <ButtonsWrapper>
//                     <Link href="/upgrade">
//                         <Button variant="primary">
//                             <Typography variant="caption">Subscribe now for $19.99/month</Typography>
//                         </Button>
//                     </Link>
//                 </ButtonsWrapper>
//             </MainContentWrapper>
//         </Modal>
//     ) : null;
// };
