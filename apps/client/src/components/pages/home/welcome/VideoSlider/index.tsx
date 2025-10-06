// import React, { FC, useCallback, useEffect, useMemo, useState } from 'react';

// import { Arrow, Card, CardWrapper, VideoSliderWrapper } from './styled';
// import { VideoModal } from './VideoModal';
// import AliceCarousel from 'react-alice-carousel';

// import IntroducingImage from '../../../../../../public/images/video-introducing.png';
// import ScreenerImage from '../../../../../../public/images/video-screener.png';
// import VisualizerImage from '../../../../../../public/images/video-visualizer.png';
// import StockChartImage from '../../../../../../public/images/video-stock_chart.png';
// import WatchlistImage from '../../../../../../public/images/video-watchlist.png';
// import { ReactComponent as PlayIcon } from '../../../../../../public/images/play.svg';
// import { ReactComponent as ChevronIcon } from '../../../../../../public/images/chevron.svg';

// import Image, { StaticImageData } from 'next/image';

// interface SlickArrowProps {
//     direction: 'left' | 'right';
//     onClick?: () => void;
// }
// const SlickArrow: FC<SlickArrowProps> = ({ direction, onClick }) => {
//     return (
//         <Arrow direction={direction} onClick={onClick}>
//             <ChevronIcon />
//         </Arrow>
//     );
// };

// interface IProps {
//     items?: Array<{ img: StaticImageData; videoId: 'string' }>;
// }
// // intro: https://youtu.be/sEkp9FpdVUs
// // screener: https://youtu.be/ls_1cBB7Sbg
// // watchlist: https://youtu.be/l6feN_ZxpRE
// // options: https://youtu.be/LWLm5Z65xuY
// // stocks: https://youtu.be/JmCLz_fgRQ0

// const mockItems = [
//     { img: IntroducingImage, videoId: 'sEkp9FpdVUs' },
//     { img: ScreenerImage, videoId: 'ls_1cBB7Sbg' },
//     { img: WatchlistImage, videoId: 'l6feN_ZxpRE' },
//     { img: VisualizerImage, videoId: 'LWLm5Z65xuY' },
//     { img: StockChartImage, videoId: 'JmCLz_fgRQ0' }
// ];

// const createItems = (
//     items: typeof mockItems,
//     handleClick: (videoId: (typeof mockItems)[number]['videoId']) => void
// ) => {
//     let deltaX = 0;
//     let difference = 0;
//     const swipeDelta = 20;

//     return items.map(({ img, videoId }) => (
//         <CardWrapper key={videoId}>
//             <Card
//                 onMouseDown={(e) => (deltaX = e.pageX)}
//                 onMouseUp={(e) => (difference = Math.abs(e.pageX - deltaX))}
//                 onClick={() => difference < swipeDelta && handleClick(videoId)}
//             >
//                 <Image src={img} alt={'Video'} />
//                 <PlayIcon className="play-button" />
//             </Card>
//         </CardWrapper>
//     ));
// };

// export const VideoSlider: FC<IProps> = () => {
//     const [openedVideoId, setOpenedVideoId] = useState<string | null>(null);

//     const onModalToggle = useCallback(
//         (id?: string | null) => {
//             document.body.style.overflow = openedVideoId ? 'auto' : 'hidden';
//             setOpenedVideoId(openedVideoId ? null : (id as string));
//         },
//         [openedVideoId]
//     );
//     const items = useMemo(() => createItems(mockItems, onModalToggle), []);

//     useEffect(() => {
//         return () => {
//             document.body.style.overflow = 'auto';
//         };
//     }, []);

//     return (
//         <>
//             <VideoSliderWrapper>
//                 <AliceCarousel
//                     mouseTracking
//                     items={items}
//                     infinite
//                     autoWidth
//                     autoHeight
//                     disableDotsControls
//                     renderNextButton={() => <SlickArrow direction={'right'} />}
//                     renderPrevButton={() => <SlickArrow direction={'left'} />}
//                 />
//             </VideoSliderWrapper>
//             {openedVideoId && <VideoModal videoId={openedVideoId} onClose={onModalToggle} />}
//         </>
//     );
// };
