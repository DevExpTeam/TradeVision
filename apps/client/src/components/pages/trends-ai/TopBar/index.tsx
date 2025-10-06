import React, { FC } from 'react';
import { useAtomValue } from 'jotai';

import { ClientRoutes, MOBILE_PHONE_ADAPTIVE_WIDTH } from '@optionswatch/common';
import { trendsWidgetActiveTickerAtom } from '@optionswatch/client/atom/trends-ai';
import { useIsMobilePhone } from '@optionswatch/client/hooks';

import { MarketStatus } from '@optionswatch/client/components/common/market-status';
import { TrendsLastUpdate } from '@optionswatch/client/components/common/trends-last-update';

import ReferralButton from '@optionswatch/client/components/common/referralButton/ReferralButton';
import { ArrowUpRight } from 'lucide-react';
import { useMediaQuery } from '@optionswatch/client/hooks/use-media-query';
import Link from 'next/link';

interface IProps {
    marketOpen: boolean;
}

export const TopBar: FC<IProps> = ({ marketOpen }) => {
    const widthEnough = useMediaQuery('(min-width: 970px)');
    const activeTicker = useAtomValue(trendsWidgetActiveTickerAtom);
    const isMobilePhone = useIsMobilePhone(MOBILE_PHONE_ADAPTIVE_WIDTH);
    const jobUrl =
        'https://lace-peak-b1b.notion.site/Product-Owner-Full-Stack-Developer-JS-Python-TradeVision-19f5524f4937805fbfd5c8cdb3c16aa2';

    return (
        <div className="flex items-center p-4 pt-2 w-full gap-3 h-[56px]">
            <div className="flex items-center w-full gap-3">
                <span className="font-semibold">TrendsAI Prediction</span>
                <MarketStatus marketOpen={marketOpen} useDivider={widthEnough} />
                <TrendsLastUpdate show={widthEnough} />

                {!isMobilePhone && (
                    <div className="flex items-center ml-auto">
                        <div className="mr-3">
                            <ReferralButton />
                        </div>
                        <Link
                            href={`${ClientRoutes.VISUALIZER}?ticker=${activeTicker}`}
                            target="_blank"
                            className="flex gap-0.5 p-2.5 rounded-md bg-gray-900 transition-all duration-200 hover:opacity-80"
                        >
                            <span className="text-xs text-white flex w-full justify-between items-center font-medium gap-1">
                                See more on advanced chart
                            </span>
                            <ArrowUpRight className="w-4 h-4 stroke-gray-500 stroke-3" />
                        </Link>
                    </div>
                )}

                {/* {!isMobilePhone && (
                    <Box display="flex" alignItems="center" marginLeft="auto">
                        <Box marginRight="12px">
                            <ReferralButton />
                        </Box>

                        <ChartPredictionLinkWrapper
                            href={`${ClientRoutes.VISUALIZER}?ticker=${activeTicker}`}
                            target="_blank"
                        >
                            <Typography variant="caption">
                                See more on advanced chart
                                <ArrowIcon />
                            </Typography>
                        </ChartPredictionLinkWrapper>
                    </Box>
                )} */}
            </div>
        </div>
    );

    // return (
    //     <BarWrapper>
    //         <TitleWrapper>
    //             <TableSelector table="TrendsAI Prediction" />
    //             <MarketStatus marketOpen={marketOpen} useDivider={widthEnough} />
    //             <TrendsLastUpdate show={widthEnough} />

    //             {!isMobilePhone && (
    //                 <Box display="flex" alignItems="center" marginLeft="auto">
    //                     <Box marginRight="12px">
    //                         <ReferralButton />
    //                     </Box>

    //                     <ChartPredictionLinkWrapper
    //                         href={`${ClientRoutes.VISUALIZER}?ticker=${activeTicker}`}
    //                         target="_blank"
    //                     >
    //                         <Typography variant="caption">
    //                             See more on advanced chart
    //                             <ArrowIcon />
    //                         </Typography>
    //                     </ChartPredictionLinkWrapper>
    //                 </Box>
    //             )}
    //         </TitleWrapper>
    //     </BarWrapper>
    // );
};
