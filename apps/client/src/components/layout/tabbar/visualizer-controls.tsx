import { useAtom, useAtomValue } from 'jotai';
import { screenerRowAtom, VisualizerViewType, visualizerViewTypeAtom } from '../../../atom/visualizer';
import { ScreenerCol } from '../../../../../../libs/common/src/lib/constants/screener/index';
import { OptionsIcon } from '../../common/icons/options';
import { NewsIcon } from '../../common/icons/news';
import { WatchlistsIcon } from '../../common/icons/watchlists';
import { isTabbarExpandedAtom } from '@optionswatch/client/atom/global';

export const VisualizerControls = () => {
    const [viewType, setViewType] = useAtom(visualizerViewTypeAtom);
    const [isExpanded] = useAtom(isTabbarExpandedAtom);

    const selectedRow = useAtomValue(screenerRowAtom);
    const noOptions = !selectedRow?.[ScreenerCol.HAS_OPTIONS];

    const handleClick = (type: VisualizerViewType) => {
        if (viewType === type) {
            setViewType(VisualizerViewType.CHART);
        } else {
            setViewType(type);
        }
    };

    return (
        <div className="mt-2 v-flex border-b border-gray-700 pb-2 transition-all duration-200 gap-1">
            {(
                [
                    {
                        value: VisualizerViewType.OPTIONS,
                        label: noOptions ? 'Options (Not Offered)' : 'Options',
                        disabled: noOptions,
                        icon: OptionsIcon
                    },
                    {
                        value: VisualizerViewType.NEWS,
                        label: 'News',
                        icon: NewsIcon
                    },
                    {
                        value: VisualizerViewType.WATCHLISTS,
                        label: 'Watchlists',
                        icon: WatchlistsIcon
                    }
                ] as const
            ).map((option) => {
                const disabled = option.value === 'options' && noOptions;
                const active = viewType === option.value;
                return (
                    <div
                        className="group flex flex-row items-center justify-end gap-1.5 w-full cursor-pointer select-none whitespace-nowrap text-gray-500 not-data-disabled:hover:text-white relative min-w-10 data-disabled:cursor-default data-disabled:opacity-50"
                        key={option.value}
                        data-disabled={disabled || undefined}
                        onClick={() => !disabled && handleClick(option.value)}
                        data-active={active || undefined}
                    >
                        {active && (
                            <span className="absolute -left-2 h-full w-[calc(100%+16px)] bg-gray-700 border-l-2 border-white -z-1" />
                        )}
                        <span className="font-semibold whitespace-nowrap text-[10px] group-data-active:text-white group-data-expanded:fade-in group-data-expanded:animate-in not-group-data-expanded:hidden">
                            {option.label}
                        </span>
                        <span className="min-w-10 min-h-10 flex justify-center items-center">
                            <option.icon className="w-4 h-4 fill-gray-500 group-data-active:fill-white" />
                        </span>
                    </div>
                );
            })}
        </div>
    );
};
