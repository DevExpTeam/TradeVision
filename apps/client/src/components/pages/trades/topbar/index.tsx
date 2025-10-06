import { assetFilterAtom, numberOfTradesQAtom, timeRangeFilterAtom } from '@optionswatch/client/atom/trades';
import { useMediaQuery } from '@optionswatch/client/hooks/use-media-query';
import { useAtom, useAtomValue } from 'jotai';
import { Switcher } from '../../../common/switcher';
import { ImportTrades } from '../import-trades';
import { DeleteButtonModal } from './delete-button';

const assetTypeOptions = [
    // {
    //     label: 'All Assets',
    //     value: 'all'
    // },
    {
        label: 'Stocks',
        value: 'stocks'
    },
    {
        label: 'Options',
        value: 'options'
    }
];

const timeRangeOptions = [
    {
        label: 'All Time',
        value: 'all'
    },
    {
        label: '1M',
        value: '1m'
    },
    {
        label: '3M',
        value: '3m'
    },
    {
        label: '6M',
        value: '6m'
    },
    {
        label: '1Y',
        value: '1y'
    },
    {
        label: '2Y',
        value: '2y'
    },
    {
        label: '5Y',
        value: '5y'
    }
];

export default function TopBar() {
    const { data: numTrades } = useAtomValue(numberOfTradesQAtom);
    const [assetFilter, setAssetFilter] = useAtom(assetFilterAtom);
    const [timeRange, setTimeRange] = useAtom(timeRangeFilterAtom);
    const isTablet = useMediaQuery('(max-width: 1024px)');

    return (
        <div className="flex gap-1.5 px-4 h-8 max-lg:h-auto">
            {isTablet ? (
                <div className="v-flex justify-start w-full gap-3">
                    <div className="flex justify-start items-center w-full gap-1">
                        <div className="flex items-center mr-auto">
                            <span className="text-md font-semibold">Trade Journal</span>
                        </div>
                        {/* <FeedbackButton
                            variant="secondary"
                            onClick={() =>
                                window.open(
                                    'https://docs.google.com/forms/d/e/1FAIpQLSf5Gk1ttKxra6xjNFefQx7_iHprZa0lze9gOrlbrzjucp2WGQ/viewform?usp=sf_link',
                                    '_blank'
                                )
                            }
                        >
                            <Typography variant="body2"> Give feedback! (Beta testers)</Typography>
                        </FeedbackButton> */}
                        <ImportTrades />
                    </div>
                    <div className="flex justify-start items-center w-full gap-1">
                        {!!numTrades && numTrades.options > 0 && numTrades.stocks > 0 && (
                            <Switcher values={timeRangeOptions} onChange={setTimeRange} selected={timeRange} />
                        )}

                        {!!numTrades && numTrades.options > 0 && numTrades.stocks > 0 && (
                            <Switcher values={assetTypeOptions} onChange={setAssetFilter} selected={assetFilter} />
                        )}
                        {!!numTrades && (numTrades.options > 0 || numTrades.stocks > 0) ? <DeleteButtonModal /> : null}
                    </div>
                </div>
            ) : (
                <>
                    <div className="flex items-center">
                        <span className="text-md font-semibold">Trade Journal</span>
                    </div>

                    <span className="w-px h-5 mx-1 my-auto bg-white/12" />

                    {!!numTrades && numTrades.options > 0 && numTrades.stocks > 0 && (
                        <Switcher values={timeRangeOptions} onChange={setTimeRange} selected={timeRange} />
                    )}

                    {/* <FeedbackButton
                        onClick={() =>
                            window.open(
                                'https://docs.google.com/forms/d/e/1FAIpQLSf5Gk1ttKxra6xjNFefQx7_iHprZa0lze9gOrlbrzjucp2WGQ/viewform?usp=sf_link',
                                '_blank'
                            )
                        }
                    >
                        <Typography variant="body2"> Give feedback! (Beta testers)</Typography>
                    </FeedbackButton> */}

                    <div
                        style={{
                            display: 'flex',
                            flex: '1',
                            gap: '24px',
                            justifyContent: 'flex-end',
                            alignItems: 'center'
                        }}
                    >
                        {!!numTrades && numTrades.options > 0 && numTrades.stocks > 0 && (
                            <Switcher values={assetTypeOptions} onChange={setAssetFilter} selected={assetFilter} />
                        )}
                        {!!numTrades && (numTrades.options > 0 || numTrades.stocks > 0) ? <DeleteButtonModal /> : null}

                        <ImportTrades />
                    </div>
                </>
            )}
        </div>
    );
}
