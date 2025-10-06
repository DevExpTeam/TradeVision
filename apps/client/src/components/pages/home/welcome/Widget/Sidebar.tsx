import Image from 'next/image';
import Link from 'next/link';
import 'react-alice-carousel/lib/alice-carousel.css';

import { ClientRoutes, HomepageStockData, TOP_5_TICKERS } from '@optionswatch/common';

import { homepageSelectedSymbolAtom } from '@optionswatch/client/atom/screener';
import { useQueryClient } from '@tanstack/react-query';
import { useAtom } from 'jotai';
import { ReactComponent as LockIcon } from '../../../../../../public/images/lock.svg';
import { TWButton } from '../../../../../ui';
import { cn } from '../../../../../utils/cn';

// TODO: rewrite to Splide
// const SliderWrapper = ({ useSlider, children }) =>
//     useSlider ? (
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
//                 items={children}
//             />
//         </StocksSliderWrapper>
//     ) : (
//         children
//     );

export const Sidebar = () => {
    const queryClient = useQueryClient();

    const [homepageSelectedSymbol, setHomepageSymbol] = useAtom(homepageSelectedSymbolAtom);

    const stockDataMap = queryClient.getQueryData<Record<string, HomepageStockData>>(['homepage-stock-data-map']) ?? {};
    const stockDataList =
        Object.keys(stockDataMap).length > 0 ? TOP_5_TICKERS.map((symbol) => stockDataMap[symbol]) : [];

    return (
        <div className="flex flex-col gap-3 font-rethink-sans">
            {stockDataList.map(({ symbol, name, lastPrice, percentChange }, index) => {
                const isPositivePercentChange = (percentChange as number) > 0;
                const isActive = homepageSelectedSymbol === symbol;
                const isLocked = index >= 3;

                return (
                    <Link
                        key={`${symbol}_${index}`}
                        href={ClientRoutes.SIGN_UP}
                        onClick={(e) => {
                            if (!isLocked) {
                                e.preventDefault();
                                setHomepageSymbol(symbol);
                            }
                        }}
                        className={cn(
                            'rounded-2xl w-full p-5 pr-4 bg-palette-gray-700/50 hover:bg-palette-gray-700/80 light:bg-palette-gray-200/50 light:hover:bg-palette-gray-200/80 transition flex min-w-[360px] cursor-pointer items-center justify-between gap-4 backdrop-blur-xl overflow-hidden',
                            isActive &&
                                "bg-palette-gray-700 light:bg-palette-gray-100 relative after:absolute after:content-[''] after:top-0 after:left-0 after:h-full after:w-[6px] after:bg-palette-blue-300 light:after:bg-palette-blue-200"
                        )}
                    >
                        <Image
                            src={`/images/sp-500/${symbol}.svg`}
                            width={48}
                            height={48}
                            alt={symbol}
                            className="rounded-full shrink-0"
                        />
                        <div className="flex flex-col gap-1.5">
                            <div className="flex items-center gap-1">
                                <p className="font-medium text-lg leading-5">{symbol}</p>
                                {isLocked && (
                                    <div className="flex rounded-full bg-palette-gray-700 light:bg-palette-gray-100 w-fit px-2 py-0.5 gap-1 items-center">
                                        {isLocked ? <LockIcon /> : null}
                                        <p className="font-medium text-sm leading-5 text-palette-gray-400 light:text-palette-gray-600">
                                            {isLocked ? 'Unlock now' : null}
                                        </p>
                                    </div>
                                )}
                            </div>
                            <p className="font-normal text-sm leading-[18px] text-palette-gray-400 light:text-palette-gray-600 max-w-[120px] whitespace-nowrap overflow-hidden text-ellipsis w-full">
                                {name}
                            </p>
                        </div>
                        <div className="flex-1 flex-col items-end text-right">
                            {!isLocked && (
                                <>
                                    <p className="font-medium text-white light:text-palette-black leading-6 text-lg">{`$${lastPrice?.toFixed(
                                        2
                                    )}`}</p>
                                    <p
                                        className={cn(
                                            'font-normal text-sm leading-[18px]',
                                            isPositivePercentChange
                                                ? 'text-palette-green-400 light:text-palette-green-500'
                                                : 'text-palette-red-400 light:text-palette-red-500'
                                        )}
                                    >{`${isPositivePercentChange ? '+' : ''}${percentChange as number}%`}</p>
                                </>
                            )}
                        </div>
                    </Link>
                );
            })}

            <Link href={ClientRoutes.SIGN_UP} className="max-md:hidden">
                <TWButton size={'lg'} variant="secondaryNew" className="w-full">
                    See more
                </TWButton>
            </Link>
        </div>
    );
};
