import React from 'react';
import Image, { StaticImageData } from 'next/image';

export const FeatureCard = ({
    image,
    title,
    description
}: {
    image: StaticImageData;
    title: string;
    description: string;
}) => {
    return (
        <>
            <div className="v-flex items-center w-[381px] max-lg:w-[300px] max-lg:h-[330px] max-md:w-[250px] max-md:h-[300px]">
                {/* <CardWrapper isLoggedIn={isLoggedIn}> */}
                <div className="h-[150px]">
                    {/* <ImageWrapper> */}
                    <Image height={150} src={image} alt={'image'} />
                    {/* </ImageWrapper> */}
                </div>
                {/* <CardContent> */}
                <div className="v-flex mt-8 mr-2 ml-4 gap-3 max-sm:w-full max-sm:mt-4 max-sm:ml-2 max-sm:mb-4">
                    <span className="text-xl font-semibold max-md:text-lg">{title}</span>
                    <span className="text-gray-400 max-md:text-sm">{description}</span>
                    {/* <Typography variant="h2">{title}</Typography> */}
                    {/* <Typography variant="body2">{description}</Typography> */}
                </div>
                {/* </CardContent> */}
                {/* </CardWrapper> */}
            </div>
        </>
    );
};
