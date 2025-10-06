import { axisDimensionAtom, axisOverlayAtom } from '@optionswatch/client/atom/visualizer';
import { InfoTooltip, TWButton } from '@optionswatch/client/ui';
import { AxisOverlayType, STOCK_CHART_TOP_BAR_HEIGHT } from '@optionswatch/common';
import { useAtom, useAtomValue } from 'jotai';
import { StrikeAxisChart } from './canvas';

export function StrikeAxisNew() {
    const [axisOverlay, setAxisOverlay] = useAtom(axisOverlayAtom);
    const { width, height } = useAtomValue(axisDimensionAtom);

    return (
        <div
            className="h-full rounded-md bg-palette-black relative border border-palette-gray-700"
            style={{
                width
            }}
        >
            <div
                className="bg-palette-black px-3 w-full flex flex-col justify-center border-b border-palette-gray-700 relative rounded-t-md overflow-hidden"
                style={{ height: STOCK_CHART_TOP_BAR_HEIGHT }}
            >
                <div className="flex gap-1 items-center">
                    <span className="font-medium text-[13px]">Strikes</span>
                    <InfoTooltip className="w-64 text-xs gap-2">
                        <span>Drag an option leg to change it&apos;s strike price.</span>
                        <span>
                            <span className="text-palette-red-400">Sold options are red</span> and{' '}
                            <span className="text-palette-green-400">bought options are green</span>.
                        </span>
                        <span>
                            Puts are labeled with <span className="font-semibold">P</span> and calls are labeled with{' '}
                            <span className="font-semibold">C</span> next to the strike price of the leg.
                        </span>
                    </InfoTooltip>
                </div>
                <span className="text-gray-500 text-2xs">Target price level</span>
            </div>
            <StrikeAxisChart />
            <div className="absolute bottom-0 left-0 w-full flex items-center justify-between h-[38px] bg-palette-black px-3 border-t border-palette-gray-700 rounded-b-md">
                <div className="flex gap-1 items-center">
                    <span className="text-palette-gray-500 font-medium text-2xs">Display</span>
                    <InfoTooltip className="text-xs w-52" side="top" sideOffset={14}>
                        Individual bars on each strike showing the level of OI/Vol (Open Interest / Volume Overlay).
                    </InfoTooltip>
                </div>
                <div className="flex gap-1.5">
                    <TWButton
                        variant="reset"
                        className="border-b-1 border-transparent text-xs py-2 px-1 leading-5 text-palette-gray-400 data-selected:border-palette-white data-selected:text-palette-white"
                        data-selected={axisOverlay === AxisOverlayType.OPEN_INTEREST || undefined}
                        onClick={() => setAxisOverlay(AxisOverlayType.OPEN_INTEREST)}
                    >
                        OI
                    </TWButton>
                    <TWButton
                        variant="reset"
                        className="border-b-1 border-transparent text-xs py-2 px-1 leading-5 text-palette-gray-400 data-selected:border-palette-white data-selected:text-palette-white"
                        data-selected={axisOverlay === AxisOverlayType.VOLUME || undefined}
                        onClick={() => setAxisOverlay(AxisOverlayType.VOLUME)}
                    >
                        Vol
                    </TWButton>
                </div>
            </div>
        </div>
    );
}
