// import React, { useCallback, useState } from 'react';
// import { Button, Typography } from '@mui/material';
// import { useRouter } from 'next/router';

// import { ButtonsWrapper, MainContentWrapper, StyledModal, TitleWrapper, VideoCover } from './styled';

// const STORAGE_KEY = 'watchlist-onboarding-closed-new';

// export const WatchlistOnboardingModal = ({ onCreateClick }: { onCreateClick: () => void }) => {
//     const router = useRouter();

//     const isOnboardingClosed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'false');

//     const [isModalVisible, setIsModalVisible] = useState(!isOnboardingClosed);

//     const handleClose = useCallback(() => {
//         localStorage.setItem(STORAGE_KEY, JSON.stringify(true));
//         setIsModalVisible(false);
//     }, [router]);

//     const onActionClick = useCallback(() => {
//         localStorage.setItem(STORAGE_KEY, JSON.stringify(true));
//         setIsModalVisible(false);
//         onCreateClick();
//     }, [setIsModalVisible, onCreateClick]);

//     return isModalVisible ? (
//         <StyledModal onClose={handleClose} contentSx={{ maxWidth: '550px' }}>
//             <VideoCover
//                 width="100%"
//                 height="100%"
//                 src={`https://www.youtube.com/embed/GdGuDlDF2Ww?&showinfo=0`}
//                 allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
//                 allowFullScreen
//                 frameBorder="0"
//                 title="Dark Pool Trades"
//             />
//             <MainContentWrapper>
//                 <TitleWrapper>
//                     <Typography variant="h2">Refreshed watchlist</Typography>
//                 </TitleWrapper>

//                 <Typography variant="body2">
//                     {`Introducing our updated watchlists: simplified and streamlined. Add, edit, and manage with ease, right from the table – effortless, efficient, and always up-to-date. Hurry up and create your first watchlist!`}
//                 </Typography>

//                 <ButtonsWrapper>
//                     <Button variant="primary" onClick={onActionClick}>
//                         <Typography variant="body2">{`Let's try`}</Typography>
//                     </Button>
//                 </ButtonsWrapper>
//             </MainContentWrapper>
//         </StyledModal>
//     ) : null;
// };
