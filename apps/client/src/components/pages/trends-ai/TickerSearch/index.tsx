// import { useCallback, useState } from 'react';
// import { Button, Typography } from '@mui/material';
// import { useAtom } from 'jotai';

// import { useIsMobilePhone } from '@optionswatch/client/hooks';
// import { MOBILE_PHONE_ADAPTIVE_WIDTH } from '@optionswatch/common';
// import { trendsWidgetSearchedTickerAtom } from '@optionswatch/client/atom/trends-ai';

// import { Modal } from '@optionswatch/client/components/common/modal';
// import { InputComponent } from './InputComponent';
// import { HeaderWrapper, SearchPlaceholder } from './styled';

// import { ReactComponent as SearchIcon } from '../../../../../public/images/search.svg';

// export const TickerSearch = () => {
//     const isMobilePhone = useIsMobilePhone(MOBILE_PHONE_ADAPTIVE_WIDTH);
//     const [isModalOpen, setIsModalOpen] = useState(false);
//     const [searchedTicker, setSearchedTicker] = useAtom(trendsWidgetSearchedTickerAtom);

//     const onModalClose = useCallback(() => {
//         setIsModalOpen(false);
//     }, []);

//     return isMobilePhone ? (
//         <>
//             <SearchPlaceholder active={!!searchedTicker} onClick={() => setIsModalOpen(true)}>
//                 <SearchIcon />
//                 <Typography variant="body1">{searchedTicker || 'Search for a ticker'}</Typography>
//                 {searchedTicker && (
//                     <Button
//                         variant="secondary-back"
//                         onClick={(e) => {
//                             e.stopPropagation();
//                             setSearchedTicker(undefined);
//                         }}
//                     >
//                         <Typography variant="caption">Reset</Typography>
//                     </Button>
//                 )}
//             </SearchPlaceholder>
//             {isModalOpen && (
//                 <Modal onClose={onModalClose} wrapperSx={{ zIndex: '1000' }}>
//                     <HeaderWrapper>
//                         <Typography variant="h2">Search</Typography>
//                     </HeaderWrapper>
//                     <InputComponent onRowClick={onModalClose} useAutoFocus={true} />
//                 </Modal>
//             )}
//         </>
//     ) : (
//         <InputComponent useAutoFocus={false} />
//     );
// };
