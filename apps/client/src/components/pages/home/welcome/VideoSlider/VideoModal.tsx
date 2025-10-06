// import React, { FC } from 'react';

// import { CloseButton, ModalWrapper } from './styled';

// import { ReactComponent as CloseIcon } from '../../../../../../public/images/close.svg';

// interface IProps {
//     videoId: string;
//     onClose: () => void;
// }

// export const VideoModal: FC<IProps> = ({ videoId, onClose }) => {
//     return (
//         <ModalWrapper>
//             <CloseButton onClick={onClose} variant="secondary">
//                 <CloseIcon />
//             </CloseButton>
//             <iframe
//                 width="100%"
//                 height="100%"
//                 src={`https://www.youtube.com/embed/${videoId}?controls='0'&showinfo='0'`}
//                 frameBorder="0"
//                 allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
//                 allowFullScreen
//                 title="Embedded youtube"
//             />
//         </ModalWrapper>
//     );
// };
