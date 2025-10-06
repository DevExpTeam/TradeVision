// import { Fragment, useState } from 'react';
// import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
// import {
//     HelpBtn,
//     HelpWrapper,
//     TabsNavBox,
//     TabsNav,
//     TabsPanel,
//     GlossaryTitle,
//     TickerSearchSimulate,
//     Explain,
//     VideoTitle,
//     VideoBox,
//     PopTitle,
//     PopValue
// } from '@optionswatch/client/components/mobile/addition/help/styled';
// import MobilePopup from '@optionswatch/client/components/common/mobile-popup';
// import GlossaryIcon from '@optionswatch/client/components/common/icons/glossary';
// import VideoIcon from '@optionswatch/client/components/common/icons/video';
// import Box from '@mui/material/Box';
// import Stack from '@mui/material/Stack';
// import PanelIcon from '@optionswatch/client/components/common/icons/panel';
// import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
// // import {
// //     SimulateIcon,
// //     SetBtn
// // } from '@optionswatch/client/components/pages/charts/right/top/mobile-axis-control/styled';
// import { Typography } from '@mui/material';
// import EarningIcon from '@optionswatch/client/components/common/icons/earning';
// import { Video } from '@optionswatch/client/components/common/video';

// export function MobileScreenerHelp() {
//     const [open, setOpen] = useState(false);
//     const [activeTab, setActiveTab] = useState<'glossary' | 'video'>('glossary');

//     return (
//         <Fragment>
//             <HelpBtn onClick={() => setOpen(true)}>
//                 <InfoOutlinedIcon fontSize="inherit" />
//             </HelpBtn>

//             <MobilePopup open={open} onOpenChange={() => setOpen(false)}>
//                 <HelpWrapper>
//                     <TabsNavBox>
//                         <TabsNav active={activeTab === 'glossary'} onClick={() => setActiveTab('glossary')}>
//                             <GlossaryIcon fontSize="inherit" />
//                             Glossary
//                         </TabsNav>
//                         <TabsNav active={activeTab === 'video'} onClick={() => setActiveTab('video')}>
//                             <VideoIcon fontSize="inherit" />
//                             Video
//                         </TabsNav>
//                     </TabsNavBox>

//                     <TabsPanel show={activeTab === 'glossary'}>
//                         <GlossaryTitle>
//                             <Typography fontWeight={600}>IV%</Typography>
//                             <Box>[ IV Percentile ]</Box>
//                         </GlossaryTitle>
//                         <Explain>High IV% means the market thinks there will be big price movement.</Explain>
//                         <Explain>(Relative to movements in past 1 year)</Explain>

//                         <GlossaryTitle sx={{ marginTop: 3.5 }}>
//                             <Stack direction={'row'} alignItems={'center'}>
//                                 <EarningIcon />
//                                 <Typography pl={1} fontWeight={600}>
//                                     30D
//                                 </Typography>
//                             </Stack>
//                             <Box>[Days till Next Earnings ]</Box>
//                         </GlossaryTitle>
//                         <Explain>
//                             When the number of days till earnings is less than 30 days, we show a warning sign
//                         </Explain>

//                         <GlossaryTitle sx={{ marginTop: 3.5 }}>
//                             <Box>
//                                 <Typography fontWeight={600}>OI</Typography>
//                             </Box>
//                             <Box>[ Options Open Interest ]</Box>
//                         </GlossaryTitle>
//                         <Explain>
//                             The number of outstanding options to be traded today across all expiration dates.
//                         </Explain>
//                         {/* <GlossaryTitle sx={{ marginTop: 3.5 }}>
//                             <Stack direction={'row'} alignItems={'center'}>
//                                 <OptionsChartIcon />
//                                 <IconSeparate>/</IconSeparate>
//                                 <StocksChartIcon />
//                             </Stack>
//                             <Box>[ Stock / Option Chart ]</Box>
//                         </GlossaryTitle>
//                         <Explain>Switch mode between Stock Chart and Option Chart</Explain> */}

//                         <GlossaryTitle sx={{ marginTop: 3.5 }}>
//                             <Typography fontWeight={600}>V</Typography>
//                             <Box>[ Options Volume ]</Box>
//                         </GlossaryTitle>
//                         <Explain>Number of options traded today across all expiration dates.</Explain>

//                         <GlossaryTitle sx={{ marginTop: 3.5 }}>
//                             <Typography fontWeight={600}>P:C</Typography>
//                             <Box>[ Put to Call Ratio ]</Box>
//                         </GlossaryTitle>
//                         <Explain>
//                             {
//                                 'Put-to-Call Option Volume Ratio < 1 means more Calls than Puts (Bullish) > 1 means more Puts than Calls (Bearish)'
//                             }
//                         </Explain>
//                     </TabsPanel>

//                     <TabsPanel show={activeTab === 'video'}>
//                         <VideoTitle>Screener Basics</VideoTitle>
//                         <VideoBox>{activeTab === 'video' && <Video videoId="qB-KD__8Plw" />}</VideoBox>

//                         <VideoTitle>Screener Filter Demo</VideoTitle>
//                         <VideoBox>{activeTab === 'video' && <Video videoId="ysVM20Q0H6w" />}</VideoBox>
//                     </TabsPanel>
//                 </HelpWrapper>
//             </MobilePopup>
//         </Fragment>
//     );
// }

// export function MobileVisualizerHelp() {
//     const [open, setOpen] = useState(false);
//     const [activeTab, setActiveTab] = useState<'glossary' | 'video'>('glossary');

//     return (
//         <Fragment>
//             <HelpBtn onClick={() => setOpen(true)}>
//                 <InfoOutlinedIcon fontSize="inherit" />
//             </HelpBtn>

//             <MobilePopup open={open} onOpenChange={() => setOpen(false)}>
//                 <HelpWrapper>
//                     <TabsNavBox>
//                         <TabsNav active={activeTab === 'glossary'} onClick={() => setActiveTab('glossary')}>
//                             <GlossaryIcon fontSize="inherit" />
//                             Glossary
//                         </TabsNav>
//                         <TabsNav active={activeTab === 'video'} onClick={() => setActiveTab('video')}>
//                             <VideoIcon fontSize="inherit" />
//                             Video
//                         </TabsNav>
//                     </TabsNavBox>

//                     <TabsPanel show={activeTab === 'glossary'}>
//                         <GlossaryTitle>
//                             <TickerSearchSimulate>TSLA</TickerSearchSimulate>
//                             <Box>[ Ticker Search ]</Box>
//                         </GlossaryTitle>
//                         <Explain>Enter the ticket you are interested to trade options for. </Explain>

//                         <GlossaryTitle sx={{ marginTop: 3.5 }}>
//                             <Stack direction={'column'} alignItems={'center'}>
//                                 <PopTitle>P.O.P</PopTitle>
//                                 <PopValue value="60%">60%</PopValue>
//                             </Stack>
//                             <Box>[ Probability of Profit ]</Box>
//                         </GlossaryTitle>
//                         <Explain>
//                             This indicators how likely your trade would be profitable (excluding commission) according
//                             to market pricing & expectations
//                         </Explain>

//                         <GlossaryTitle sx={{ marginTop: 3.5 }}>
//                             <Box>
//                                 <PanelIcon color={'primary'} fontSize="small" />
//                             </Box>
//                             <Box>[ Trade Details ]</Box>
//                         </GlossaryTitle>
//                         <Explain>Max Loss:</Explain>
//                         <Explain>Max amount that can be lost in the trade (excluding commission)</Explain>
//                         <br />
//                         <Explain>Max Profit:</Explain>
//                         <Explain>
//                             Max amount that can be gained in the trade (discounting commission). % is expressed using
//                             the max loss as the base
//                         </Explain>
//                         <br />
//                         <Explain>Net Credit / Debit:</Explain>
//                         <Explain>
//                             The amount you get (Credit) or have to pay upfront (Debit) at the beginning of the trade
//                         </Explain>

//                         {/* <GlossaryTitle sx={{ marginTop: 3.5 }}>
//                             <Stack direction={'row'} alignItems={'center'}>
//                                 <OptionsChartIcon />
//                                 <IconSeparate>/</IconSeparate>
//                                 <StocksChartIcon />
//                             </Stack>
//                             <Box>[ Stock / Option Chart ]</Box>
//                         </GlossaryTitle>
//                         <Explain>Switch mode between Stock Chart and Option Chart</Explain> */}

//                         <GlossaryTitle sx={{ marginTop: 3.5 }}>
//                             <Box>
//                                 <SettingsOutlinedIcon color="primary" fontSize="small" />
//                             </Box>
//                             <Box>[ Additional Functions ]</Box>
//                         </GlossaryTitle>
//                         <Stack direction={'row'} alignItems={'center'} mb={0.5}>
//                             {/* <SimulateIcon />
//                             <SetBtn selected={false}>OI</SetBtn>
//                             <SetBtn selected>Volume</SetBtn> */}
//                         </Stack>
//                         <Explain>[Paid Feature] OI or Volume bars. Length of the bar indicates the number</Explain>
//                     </TabsPanel>

//                     <TabsPanel show={activeTab === 'video'}>
//                         <VideoTitle>Option Visualizer Basics</VideoTitle>
//                         <VideoBox>{activeTab === 'video' && <Video videoId="FWhn5AO6ihI" />}</VideoBox>

//                         <VideoTitle>Options Stats - POP / Others</VideoTitle>
//                         <VideoBox>{activeTab === 'video' && <Video videoId="uW1m1DCdhw8" />}</VideoBox>

//                         <VideoTitle>Trade using OI / vol overlay (put / call wall)</VideoTitle>
//                         <VideoBox>{activeTab === 'video' && <Video videoId="2qGF0xd8Kos" />}</VideoBox>
//                     </TabsPanel>
//                 </HelpWrapper>
//             </MobilePopup>
//         </Fragment>
//     );
// }
