import AutoScaleButton from '../autoscale-button';
import DateRangeSelect from '../data-range-select';
import TechnicalIndicatorSelectNew from '../technical-indicator-new/select';

export const BottomBar = () => {
    return (
        <div className="h-[39px] w-full flex items-center px-3 gap-2 text-[11px] font-medium border-t border-palette-gray-700 bg-palette-black z-10">
            <DateRangeSelect />
            <TechnicalIndicatorSelectNew />
            <AutoScaleButton />
        </div>
    );
};
