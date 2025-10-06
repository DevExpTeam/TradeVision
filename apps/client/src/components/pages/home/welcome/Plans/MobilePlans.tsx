// import React, { FC } from 'react';
// import { IProps, plansConfig } from '.';
// import { PlanCard } from './PlanCard';
// import { PlansWrapper } from './styled';
// import AliceCarousel from 'react-alice-carousel';
// import 'react-alice-carousel/lib/alice-carousel.css';

// export const MobilePlans: FC<IProps> = ({ isAnnualPlan }) => {
//     return (
//         <PlansWrapper>
//             <AliceCarousel
//                 mouseTracking
//                 autoWidth
//                 autoHeight
//                 disableDotsControls
//                 disableButtonsControls
//                 paddingLeft={16}
//                 paddingRight={16}
//                 activeIndex={1}
//                 items={plansConfig.map((plan) => (
//                     <PlanCard key={plan.id} isAnnual={isAnnualPlan} {...plan} />
//                 ))}
//             />
//         </PlansWrapper>
//     );
// };
