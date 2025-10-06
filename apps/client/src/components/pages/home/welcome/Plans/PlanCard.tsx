// import React, { FC, useMemo } from 'react';
// import Image from 'next/image';
// import { Button, Typography } from '@mui/material';

// import { CardWrapper, FeatureRow, FeaturesWrapper } from './styled';
// import { Plan } from '.';
// import Link from 'next/link';
// import { ClientRoutes } from '@optionswatch/common';

// interface IProps extends Plan {
//     isAnnual: boolean;
// }

// export const PlanCard: FC<IProps> = ({
//     title,
//     price,
//     description,
//     buttonText,
//     buttonVariant,
//     features,
//     highlight = false,
//     isAnnual
// }) => {
//     const subType = useMemo(() => (isAnnual ? 'annual' : 'month'), [isAnnual]);

//     return (
//         <CardWrapper highlight={highlight}>
//             <Typography variant="body1">{title}</Typography>
//             <Typography variant="h2" sx={{ margin: '16px 0 8px 0' }}>
//                 {!price[subType].adornment ? (
//                     price[subType].main
//                 ) : (
//                     <>
//                         {price[subType].main}
//                         <span>{price[subType].adornment}</span>
//                         {price[subType].perMonth && <span className="per-month">{` / month`}</span>}
//                     </>
//                 )}
//             </Typography>
//             <Typography variant="body2">{description[subType]}</Typography>
//             <Link href={ClientRoutes.SIGN_UP}>
//                 <Button style={{ fontFamily: 'Rethink Sans, sans-serif' }} variant={buttonVariant}>
//                     {buttonText}
//                 </Button>
//             </Link>

//             <FeaturesWrapper>
//                 {features.map(({ title, enabled }) => (
//                     <FeatureRow key={title}>
//                         <Image
//                             src={`/images/${enabled ? 'circle-check' : 'cancel'}.svg`}
//                             width={24}
//                             height={24}
//                             alt={title}
//                         />
//                         <Typography variant="body2">{title}</Typography>
//                     </FeatureRow>
//                 ))}
//             </FeaturesWrapper>
//         </CardWrapper>
//     );
// };
