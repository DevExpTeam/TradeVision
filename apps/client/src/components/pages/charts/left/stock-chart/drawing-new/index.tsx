import { drawingSwitchAtom } from '@optionswatch/client/atom/visualizer/stocks';
import { drawingToolAtom } from '@optionswatch/client/atom/visualizer/stocks/effect/drawing-tool';
import { TWButton, TWTooltip, TWTooltipContent, TWTooltipTrigger } from '@optionswatch/client/ui';
import { DrawingType } from '@optionswatch/common';
import { useAtomValue, useSetAtom } from 'jotai';
import { MouseEventHandler } from 'react';
import { IntervalSelect } from '../../top/selected-row-info/interval-select';
import { DRAWING_BUTTONS_MAP, ICONS_MAP, TOOLTIPS_MAP } from './button';

function DrawingButton({ onClick, type }: { onClick: MouseEventHandler; type: DrawingType | 'delete' | 'hide' }) {
    const selectedDrawing = useAtomValue(drawingSwitchAtom);
    return (
        <TWTooltip key={type}>
            <TWTooltipTrigger asChild>
                <TWButton
                    variant="ghost"
                    className="p-1 bg-palette-gray-700 text-palette-gray-500 data-selected:text-white rounded-sm active:bg-white/15"
                    onClick={onClick}
                    data-selected={selectedDrawing === type || undefined}
                >
                    {ICONS_MAP[type]}
                </TWButton>
            </TWTooltipTrigger>

            <TWTooltipContent>{TOOLTIPS_MAP[type]}</TWTooltipContent>
        </TWTooltip>
    );
}

function DrawingSelect() {
    const drawingTool = useAtomValue(drawingToolAtom);
    const setSelectedDrawing = useSetAtom(drawingSwitchAtom);

    return (
        <div className="flex gap-1 items-center">
            <IntervalSelect />
            <span className="h-[18px] w-[1px] bg-palette-gray-600 mx-1" />
            {DRAWING_BUTTONS_MAP.map((type) => {
                return <DrawingButton key={type} onClick={() => setSelectedDrawing(type)} type={type} />;
            })}
            <span className="h-[18px] w-[1px] bg-palette-gray-600 mx-1" />
            <DrawingButton onClick={() => drawingTool?.deleteAllDrawings()} type="delete" />
        </div>
    );
}

export default DrawingSelect;
