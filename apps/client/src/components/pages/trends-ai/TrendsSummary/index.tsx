// import React from 'react';
// import { TrendDataRow, TrendDataWrapper } from './styled';
// import { Skeleton, Typography } from '@mui/material';
// import Link from 'next/link';
// import { ReactComponent as ArrowIcon } from '../../../../../public/images/arrow.svg';
// import { ReactComponent as CurveArrowIcon } from '../../../../../public/images/curve-arrow.svg';
// import { ReactComponent as StarsIcon } from '../../../../../public/images/stars.svg';
// import { ReactComponent as InfoIcon } from '../../../../../public/images/info.svg';

// import { roundTo } from '@optionswatch/utils';
// import { Tooltip } from '@optionswatch/client/components/mui/tooltip';
// import { BacktestPeriod } from '@optionswatch/client/components/common/trends-backtest-summary/BacktestPeriod';

// export const TrendsSummary = ({ metadata }) => {
//     const [startDate, endDate] = [metadata?.backtest_start_date, metadata?.backtest_end_date];
//     const [trendsAiReturns, buyAndHoldReturns] = [
//         metadata?.backtest_trends_ai_returns,
//         metadata?.backtest_buy_and_hold_returns
//     ];

//     return (
//         <TrendDataWrapper>
//             <StarsIcon />
//             <TrendDataRow direction={trendsAiReturns > 0 ? 'up' : 'down'}>
//                 <Typography variant="body1">
//                     <span>TrendAI</span> over this period:
//                 </Typography>
//                 {trendsAiReturns ? (
//                     <>
//                         <CurveArrowIcon />
//                         <Typography variant="body1">
//                             <span>{`${roundTo(trendsAiReturns * 100, 2)}%`}</span>
//                         </Typography>
//                     </>
//                 ) : (
//                     <Skeleton variant="text" sx={{ fontSize: '16px', width: '70px', marginLeft: '8px' }} />
//                 )}
//             </TrendDataRow>
//             <TrendDataRow direction={buyAndHoldReturns > 0 ? 'up' : 'down'}>
//                 <Typography variant="body1">
//                     <span>Buy and hold</span> over this period:
//                 </Typography>
//                 {buyAndHoldReturns ? (
//                     <>
//                         <CurveArrowIcon />
//                         <Typography variant="body1">
//                             <span>{`${roundTo(buyAndHoldReturns * 100, 2)}%`}</span>
//                         </Typography>
//                     </>
//                 ) : (
//                     <Skeleton variant="text" sx={{ fontSize: '16px', width: '70px', marginLeft: '8px' }} />
//                 )}
//                 <Tooltip
//                     placement={'bottom-start'}
//                     sx={{ paddingLeft: 0, margin: 0 }}
//                     title={<BacktestPeriod startDate={startDate} endDate={endDate} />}
//                 >
//                     <InfoIcon fontSize="small" sx={{ cursor: 'pointer' }} />
//                 </Tooltip>
//             </TrendDataRow>

//             <Link href="/blog/everything-you-need-to-know-on-how-to-build-trendsai-a-comprehensive-guide/">
//                 <Typography variant="caption">Learn more</Typography>
//                 <ArrowIcon />
//             </Link>
//         </TrendDataWrapper>
//     );
// };
