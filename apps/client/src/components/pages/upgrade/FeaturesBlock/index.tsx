import { ReactNode } from 'react';

import { CircleCheck } from 'lucide-react';
import { cn } from '../../../../utils/cn';

const featuresConfig: Array<{
    id: string;
    label: string;
    highlight?: boolean;
    LabelComponent?: ReactNode;
    // TooltipComponent: ReactNode;
}> = [
    {
        id: 'trends_predictions',
        label: 'TrendsAI Prediction',
        highlight: true,
        LabelComponent: (
            <div className="bg-lemon text-palette-black rounded-full px-2 py-1 text-xs font-semibold">NEW</div>
        )
        // TooltipComponent: (
        //     <TooltipWrapper>
        //         <Image priority src="/images/upgrade-features/trends.png" width={267} height={163} alt="trends" />
        //         <TooltipTitleWrapper>
        //             <Typography variant="caption">TrendsAI Prediction</Typography>
        //             <Label variant="primary" className="title-label">
        //                 <Typography variant="caption">NEW</Typography>
        //             </Label>
        //         </TooltipTitleWrapper>
        //         <Typography variant="caption">
        //             Our new algorithm, achieves a 26.9% annualized profit , outperforming other strategies like
        //             BuyAndHold and CrossOver.
        //         </Typography>
        //     </TooltipWrapper>
        // )
    },
    {
        id: 'chart_layout',
        label: 'Advanced Chart Layout'
        // TooltipComponent: (
        //     <TooltipWrapper>
        //         <Image priority src="/images/upgrade-features/chart.png" width={267} height={163} alt="trends" />
        //         <TooltipTitleWrapper>
        //             <Typography variant="caption">Advanced chart layout</Typography>
        //         </TooltipTitleWrapper>
        //         <Typography variant="caption">
        //             Our chart layout combines stock and option profit/loss charts for optimal analysis.
        //         </Typography>
        //     </TooltipWrapper>
        // )
    },
    {
        id: 'smart',
        label: 'Dark Pool Trades'
        // TooltipComponent: (
        //     <TooltipWrapper>
        //         <Image priority src="/images/upgrade-features/smart.png" width={267} height={163} alt="trends" />
        //         <TooltipTitleWrapper>
        //             <Typography variant="caption">Dark Pool Trades</Typography>
        //         </TooltipTitleWrapper>
        //         <Typography variant="caption">
        //             See the options trades the so called “Smart Money” is placing, including Dark Pool trades!
        //         </Typography>
        //     </TooltipWrapper>
        // )
    },
    {
        id: 'watchlists',
        label: 'Multiple Watchlists',
        LabelComponent: (
            <div className="bg-palette-gray-400 text-palette-black rounded-full px-2 py-1 text-xs font-semibold">
                USERS CHOICE
            </div>
        )
        // TooltipComponent: (
        //     <TooltipWrapper>
        //         <Image priority src="/images/upgrade-features/watchlists.png" width={267} height={163} alt="trends" />
        //         <TooltipTitleWrapper>
        //             <Typography variant="caption">Multiple Watchlists</Typography>
        //             <Label variant="secondary" className="title-label">
        //                 <Typography variant="caption">USERS CHOICE</Typography>
        //             </Label>
        //         </TooltipTitleWrapper>
        //         <Typography variant="caption">
        //             Monitor even more watchlists with our upgraded plan — perfect for those who like to keep their
        //             opportunities organized.
        //         </Typography>
        //     </TooltipWrapper>
        // )
    },
    {
        id: 'support',
        label: 'Support & Resistance Zones'
        // TooltipComponent: (
        //     <TooltipWrapper>
        //         <Image priority src="/images/upgrade-features/support.png" width={267} height={163} alt="trends" />
        //         <TooltipTitleWrapper>
        //             <Typography variant="caption">Support & Resistance Zones</Typography>
        //         </TooltipTitleWrapper>
        //         <Typography variant="caption">
        //             Set up smarter trades with insights into market maker positions.
        //         </Typography>
        //     </TooltipWrapper>
        // )
    },
    {
        id: 'chance_of_proffit',
        label: 'Chance Of Profit'
        // TooltipComponent: (
        //     <TooltipWrapper>
        //         <Image
        //             priority
        //             src="/images/upgrade-features/chance_of_profit.png"
        //             width={267}
        //             height={163}
        //             alt="trends"
        //         />
        //         <TooltipTitleWrapper>
        //             <Typography variant="caption">Chance Of Profit</Typography>
        //         </TooltipTitleWrapper>
        //         <Typography variant="caption">
        //             Get access to the market’s expectation of how likely your options trade will be.
        //         </Typography>
        //     </TooltipWrapper>
        // )
    }
];

export const FeaturesBlock = () => {
    // const [openedFeatureId, setOpenedFeatureId] = useState<(typeof featuresConfig)[number]['id'] | null>(null);

    // const openedFeatureData = useMemo(() => featuresConfig.find(({ id }) => id === openedFeatureId), [openedFeatureId]);

    return (
        <>
            <div className="flex flex-1 flex-col items-center lg:w-full lg:max-w-[612px] rounded-3xl backdrop-blur-2xl lg:p-8 gap-4 lg:border border-palette-gray-700 w-full  bg-palette-black">
                <div className="flex flex-col w-full gap-4">
                    <h3 className="text-2xl font-bold">What do you get with Premium</h3>
                    {featuresConfig.map(({ id, label, highlight, LabelComponent }) => (
                        <div
                            className={cn(
                                'flex items-center gap-3 p-3 rounded-md border border-palette-gray-700',
                                highlight && 'border-lemon'
                            )}
                            key={id}
                        >
                            <CircleCheck className="w-5 h-5 text-lemon" />
                            <span className="text-sm">{label}</span>
                            {LabelComponent}
                        </div>
                    ))}
                </div>
            </div>
            {/* {openedFeatureData && (
                <Modal
                    onClose={() => setOpenedFeatureId(null)}
                    wrapperSx={{ zIndex: '1000', maxHeight: 'unset' }}
                    contentSx={{ maxHeight: 'unset' }}
                >
                    {openedFeatureData.TooltipComponent}
                </Modal>
            )} */}
        </>
    );
};
