import { ReactNode } from 'react';
import 'react-alice-carousel/lib/alice-carousel.css';

import { Splide, SplideSlide } from '@splidejs/react-splide';
import '@splidejs/react-splide/css';
import { AutoScroll } from '@splidejs/splide-extension-auto-scroll';

interface Review {
    id: string;
    text: Array<{ item: ReactNode; highlighted?: boolean }>;
    authorName: string;
}

const reviews: Array<Review> = [
    {
        id: '1',
        text: [
            {
                item: (
                    <>
                        This is the most <b>intuitive options platform I&apos;ve ever seen.</b>
                    </>
                )
            }
        ],
        authorName: 'OnUber'
    },
    {
        id: '2',
        text: [
            {
                item: (
                    <>
                        TradeVision helps make things a little easier and{' '}
                        <b>gives me confidence to entering and exiting trades.</b>
                    </>
                )
            }
        ],
        authorName: 'GuineaPigsareCool'
    },
    {
        id: '3',
        text: [
            {
                item: (
                    <>
                        Tradevision is <b>breaking the gambler out of me and making me the investor</b> I am supposed to
                        be.
                    </>
                )
            }
        ],
        authorName: 'Ma3349'
    },
    {
        id: '4',
        text: [
            {
                item: (
                    <>
                        <b>The new breakout indicator adds so much value through time savings</b>, this feature helps me
                        screen thousands of stocks in minutes.
                    </>
                )
            }
        ],
        authorName: 'Henry'
    },
    {
        id: '5',
        text: [
            {
                item: (
                    <>
                        <b>If you are trading options and not using TradeVision</b> I don&apos;t know what to tell you.
                    </>
                )
            }
        ],
        authorName: 'SimplifyingComplexity'
    },
    {
        id: '6',
        text: [
            {
                item: (
                    <>
                        TradeVision is great! <b>I don&apos;t trade without checking TV!</b>
                    </>
                )
            }
        ],
        authorName: 'Richard S.'
    },
    {
        id: '7',
        text: [
            {
                item: (
                    <>
                        I love TradeVision. <b>Worth the subscription. It pays for itself.</b>
                    </>
                )
            }
        ],
        authorName: 'UncleRoman'
    }
];

export const ReviewsSlider = () => {
    return (
        <div className="w-full mt-10 z-[1] relative">
            <Splide
                options={{
                    type: 'loop',
                    drag: 'free',
                    focus: 'center',
                    perPage: 4,
                    autoScroll: {
                        speed: 0.5
                    },
                    arrows: false,
                    pagination: false,
                    breakpoints: {
                        835: {
                            perPage: 1
                        },
                        1200: {
                            perPage: 2
                        },
                        1300: {
                            perPage: 3
                        }
                    },
                    gap: '16px',
                    padding: {
                        left: '16px',
                        right: '16px'
                    }
                }}
                extensions={{ AutoScroll }}
            >
                {reviews.map(({ id, text, authorName }) => (
                    <SplideSlide key={id}>
                        <div className="h-[242px] w-full md:px-1.5 md:cursor-pointer font-[Rethink_Sans]">
                            <div className="flex flex-col justify-between p-8 backdrop-blur-md bg-gradient-to-b from-palette-blue-800 light:from-palette-blue-100 to-transparent h-full overflow-hidden relative m-[1px] rounded-3xl border border-palette-gray-700 light:border-palette-gray-100">
                                <div className="flex flex-col relative justify-between flex-1">
                                    <p className="md:text-lg md:leading-7.5 text-base leading-6.5">
                                        {text.map(({ item }, index) => (
                                            <span className="highlight" key={index}>
                                                {item}
                                            </span>
                                        ))}
                                    </p>
                                    <p className="text-[15px] font-semibold leading-[22px] tracking-[-0.1px] w-fit text-palette-gray-400 light:text-palette-gray-600">
                                        @{authorName}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </SplideSlide>
                ))}
            </Splide>
        </div>
    );
};
