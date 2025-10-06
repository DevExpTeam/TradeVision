import { drawingToolAtom } from '@optionswatch/client/atom/visualizer/stocks/effect/drawing-tool';
import {
    TWContextMenuItem,
    TWContextMenuSub,
    TWContextMenuSubContent,
    TWContextMenuSubTrigger
} from '@optionswatch/client/ui';
import { useAtomValue } from 'jotai';

export function SettingsSubMenu({ hoveredDrawing, title, option, values, asEnum = false }) {
    const drawingTool = useAtomValue(drawingToolAtom);
    return (
        <TWContextMenuSub>
            <TWContextMenuSubTrigger className="pl-6.5">{title}</TWContextMenuSubTrigger>
            <TWContextMenuSubContent className="v-flex gap-0 p-1 min-w-10">
                {values.map((value, index) => {
                    return (
                        <TWContextMenuItem
                            key={index}
                            className="rounded-md"
                            onSelect={(e) => {
                                if (!hoveredDrawing.last) return;
                                e.preventDefault();
                                hoveredDrawing.last.applyOptions({ [option]: asEnum ? index : value });
                                drawingTool?.fireDrawingChangedCallback();
                            }}
                        >
                            {value}
                        </TWContextMenuItem>
                    );
                })}
            </TWContextMenuSubContent>
        </TWContextMenuSub>
    );
}
