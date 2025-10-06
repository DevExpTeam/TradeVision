// import React, { useEffect } from 'react';
// import { Typography } from '@mui/material';
// import { Wrapper, ChatButton } from '../../desktop/desktop-support/styled';

// function DesktopSupport() {
//     const openChatHandle = () => {
//         if (window.Intercom) {
//             window.Intercom('show');
//         }
//     };

//     return (
//         <Wrapper>
//             <Typography variant="h5">Send us an email</Typography>

//             <Typography variant="caption">
//                 {`For any questions, feel free to\nsend us an email\nat `}
//                 <a href="mailto:help@tradevision.io">help@tradevision.io</a>
//             </Typography>
//             <Typography variant="caption">{`We usually aim to reply your\nemails within 2 to 3 business\ndays.`}</Typography>
//             <Typography variant="h5" sx={{ marginTop: '20px' }}>{`Chat with us online`}</Typography>
//             <Typography variant="caption">{`For a quicker response, use our\nonline chat`}</Typography>

//             <ChatButton id={'chat-button'} variant="primary" onClick={openChatHandle}>
//                 Start a chat
//             </ChatButton>
//         </Wrapper>
//     );
// }

// export default DesktopSupport;
