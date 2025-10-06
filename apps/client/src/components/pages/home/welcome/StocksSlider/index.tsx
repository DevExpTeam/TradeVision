// import React, { FC } from 'react';
// import Image from 'next/image';

// import { StockCard, StockCardDivider, StockInfoRow, StocksSliderWrapper, TitleWrapper } from './styled';
// import { Box, Stack, Typography, useMediaQuery, useTheme } from '@mui/material';

// import { ReactComponent as TriangleRedIcon } from '../../../../../../public/images/triangle-red.svg';
// import { ReactComponent as TriangleGreenIcon } from '../../../../../../public/images/triangle-green.svg';

// import AliceCarousel from 'react-alice-carousel';
// import 'react-alice-carousel/lib/alice-carousel.css';
// import { HomepageStockData } from '@optionswatch/common';

// interface IProps {
//     items: Array<HomepageStockData>;
// }
// export const StocksSlider: FC<IProps> = ({ items }) => {
//     const theme = useTheme();
//     const isDesktop = useMediaQuery(theme.breakpoints.up(700));

//     return (
//         <StocksSliderWrapper>
//             <AliceCarousel
//                 mouseTracking
//                 infinite
//                 autoPlay
//                 autoWidth
//                 autoHeight
//                 disableDotsControls
//                 autoPlayStrategy="none"
//                 disableButtonsControls
//                 autoPlayInterval={0}
//                 animationDuration={8000}
//                 animationEasingFunction="linear"
//                 items={items.map(({ symbol, name, lastPrice, percentChange }, index) => (
//                     <StockCard key={`${symbol}_${index}`}>
//                         <StockInfoRow>
//                             <Image src={`/images/sp-500/${symbol}.svg`} width={40} height={40} alt={symbol} />
//                             <TitleWrapper>
//                                 <Typography variant="body1">{symbol}</Typography>
//                                 <Typography variant="body2" color={{ color: theme.palette.text.secondary }}>
//                                     {name}
//                                 </Typography>
//                             </TitleWrapper>
//                             <Stack sx={{ flex: '1', alignItems: 'end' }}>
//                                 <Typography variant="body1">{`$${lastPrice}`}</Typography>
//                                 <Box sx={{ display: 'flex', alignItems: 'center', gap: '1px' }}>
//                                     {(percentChange as number) > 0 ? <TriangleGreenIcon /> : <TriangleRedIcon />}
//                                     <Typography variant="body2">{`${percentChange as number}%`}</Typography>
//                                 </Box>
//                             </Stack>
//                         </StockInfoRow>
//                         <StockCardDivider />
//                         {/* <StockInfoRow sx={{ gap: '2px' }}>
//                             <Typography variant="body2" color={{ color: theme.palette.text.secondary }}>
//                                 Implied volatility
//                             </Typography>
//                             <Typography variant="body2">{`${ivPercentile}%`}</Typography>
//                         </StockInfoRow> */}
//                     </StockCard>
//                 ))}
//             />
//         </StocksSliderWrapper>
//     );
// };
