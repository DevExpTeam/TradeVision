// import Box from '@mui/material/Box';
// import Typography from '@mui/material/Typography';
// import { useTheme } from '@mui/material/styles';
// import ContentWithSiderNav from '@optionswatch/client/components/common/content-with-sider-nav';
// import {
//     LetterBulletWrapper,
//     TipNumberWrapper,
//     TipRow,
//     PageWrapper,
//     GuideWrapper
// } from '@optionswatch/client/components/pages/help/styled';
// import { GuideVideoContent } from '@optionswatch/common';
// import { useEffect } from 'react';
// import DesktopSupport from '../../desktop/desktop-support';
// import { Youtube } from '../../common/youtube';

// function GuideSection({ record }: { record: GuideVideoContent }) {
//     const { id, title, faq, videoId } = record;
//     const theme = useTheme();

//     return (
//         <Box sx={{ display: 'flex', flexDirection: 'column', gap: '56px', marginBottom: '72px' }}>
//             <TipRow key={id}>
//                 <Youtube videoId={videoId} />
//                 <Box>
//                     <Box
//                         sx={{
//                             display: 'flex',
//                             gap: '12px',
//                             marginBottom: '24px'
//                         }}
//                     >
//                         <TipNumberWrapper>{id}</TipNumberWrapper>
//                         <Typography variant="h4" sx={{ fontWeight: '600', fontSize: '28px' }}>
//                             {title}
//                         </Typography>
//                     </Box>
//                     <Box sx={{ display: 'flex', flexDirection: 'column' }}>
//                         {faq.map(({ id, question, answers }, key) => (
//                             <Box key={key}>
//                                 <Box
//                                     sx={{
//                                         display: 'flex',
//                                         gap: theme.spacing(1.5),
//                                         paddingBottom: 1.2,
//                                         paddingLeft: 1
//                                     }}
//                                 >
//                                     <LetterBulletWrapper />
//                                     <Typography variant="body2">{question}</Typography>
//                                 </Box>
//                                 <Box sx={{ paddingLeft: 2.5 }}>
//                                     {answers?.map(({ id, value }) => (
//                                         <Typography
//                                             key={id}
//                                             variant="body2"
//                                             sx={{
//                                                 fontSize: '12px',
//                                                 fontWeight: '500',
//                                                 color: theme.palette.grey.A400
//                                             }}
//                                         >
//                                             {`• ${value}`}
//                                         </Typography>
//                                     ))}
//                                 </Box>
//                             </Box>
//                         ))}
//                     </Box>
//                 </Box>
//             </TipRow>
//         </Box>
//     );
// }

// interface GuideProps {
//     data: GuideVideoContent[];
// }

// function Guide({ data }: GuideProps) {
//     const theme = useTheme();

//     useEffect(() => {
//         if (window.navigator.cookieEnabled) {
//             localStorage.setItem('isGuideVisited', 'true');
//         }
//     }, []);

//     return (
//         <PageWrapper>
//             <DesktopSupport />
//             <GuideWrapper>
//                 <Box pb={4}>
//                     <Typography variant="h4" sx={{ fontWeight: '600', fontSize: '28px' }}>
//                         Guide
//                     </Typography>
//                     <Typography
//                         variant="body2"
//                         sx={{
//                             fontWeight: '500',
//                             color: theme.palette.grey.A400,
//                             marginTop: '12px'
//                         }}
//                     >
//                         Video tutorials demonstrating various OptionsWatch.io features in action
//                     </Typography>
//                     <Typography
//                         variant="body2"
//                         sx={{
//                             fontWeight: '500',
//                             color: theme.palette.grey.A400,
//                             marginTop: '12px'
//                         }}
//                     >
//                         {`For more walkthrough videos, check out our`}
//                         <Typography
//                             variant="body2"
//                             component="a"
//                             href="https://www.youtube.com/@OptionsWatch"
//                             target="__blank"
//                             sx={{ color: theme.palette.primary.light, fontWeight: '500', marginLeft: '3px' }}
//                         >
//                             {`Youtube Channel`}
//                         </Typography>
//                     </Typography>
//                 </Box>
//                 {data.map((row, key) => (
//                     <ContentWithSiderNav.Item key={key} title={row.title}>
//                         <GuideSection record={row} />
//                     </ContentWithSiderNav.Item>
//                 ))}
//             </GuideWrapper>
//         </PageWrapper>
//     );
// }

// Guide.defaultProps = {
//     data: [
//         {
//             id: '01',
//             title: 'Introducing OptionsWatch',
//             faq: [
//                 {
//                     id: 'a',
//                     question: 'OptionsWatch combines all the information you need to find trades in one place'
//                 },
//                 {
//                     id: 'b',
//                     question: 'Stock Screener / Stock chart / Profit Calculator and more to come'
//                 },
//                 {
//                     id: 'd',
//                     question:
//                         'I have over 10 years of experience as an options trader and have worked on the trading floor of an investment bank.'
//                 },
//                 {
//                     id: 'e',
//                     question:
//                         'Have a track record as a consistently profitable trader and have the privilege of helping 1000s of students hone their trading skills.'
//                 },
//                 {
//                     id: 'f',
//                     question:
//                         'In my daily routine, it takes switching between 3 to 4 apps in order to get all information I need to set up a trade.'
//                 },
//                 {
//                     id: 'f',
//                     question:
//                         'Here we aim to build an app that provides all the information you need to find trades in a simple, easy-to-use manner.'
//                 }
//             ],
//             videoId: 'sEkp9FpdVUs'
//         },
//         {
//             id: '02',
//             title: 'Feature: Screener',
//             faq: [
//                 { id: 'a', question: 'Use the Screener to filter down the list of stocks' },
//                 {
//                     id: 'b',
//                     question: 'Click on a row in the table. The stock and option charts will appear side-by-side'
//                 }
//             ],
//             videoId: '7R9Gqqpw60E'
//         },
//         {
//             id: '03',
//             title: ' Feature: Watchlist',
//             faq: [
//                 { id: 'a', question: 'Default watchlists such as S&P500 and NASDAQ are provided' },
//                 { id: 'b', question: 'You can also create your own watchlist with your favorite tickers' }
//             ],
//             videoId: 'GdGuDlDF2Ww'
//         },
//         {
//             id: '04',
//             title: 'Feature: Options Profit Visualizer',
//             faq: [
//                 {
//                     id: 'a',
//                     question: 'View details about your trade: Max profit, Max loss, Break even price & Chance of profit'
//                 },
//                 {
//                     id: 'b',
//                     question:
//                         '[Paid Feature]: The red / green bars represent the Open Interest (OI) or volume of the trade at each strike price'
//                 }
//             ],
//             videoId: 'LWLm5Z65xuY'
//         },
//         {
//             id: '05',
//             title: 'Feature: Stock Chart',
//             faq: [
//                 {
//                     id: 'a',
//                     question:
//                         'Stock daily trading volume at the bottom of the stock chart. [Paid Feature]: Earnings date indicated on the date axis'
//                 },
//                 {
//                     id: 'b',
//                     question: 'Technical indicators are available, e.g. Moving Avg., Bollinger Bands etc'
//                 }
//             ],
//             videoId: 'JmCLz_fgRQ0'
//         }
//     ]
// };

// export default Guide;
