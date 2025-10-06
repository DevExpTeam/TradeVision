import { drawingToolAtom, hoveredDrawingAtom } from '@optionswatch/client/atom/visualizer/stocks/effect/drawing-tool';
import { TWContextMenuContent, TWContextMenuItem, TWContextMenuSeparator } from '@optionswatch/client/ui';
import { useAtomValue } from 'jotai';
import { Trash2 } from 'lucide-react';
import { ColorPickerSubMenu } from './color-picker';
import { contextSubMenuSettings } from './settings';
import { SettingsSubMenu } from './submenu';

export default function DrawingContextMenu() {
    const drawingTool = useAtomValue(drawingToolAtom);
    const hoveredDrawing = useAtomValue(hoveredDrawingAtom);

    return (
        <TWContextMenuContent className="w-44 p-1">
            {Object.entries(contextSubMenuSettings).map(([option, { title, values, asEnum }]) => {
                if (!hoveredDrawing.last || !(option in (hoveredDrawing.last?._options ?? {}))) return null;

                if (title.includes('Color')) {
                    return (
                        <ColorPickerSubMenu
                            key={option}
                            hoveredDrawing={hoveredDrawing}
                            option={option}
                            title={title}
                        />
                    );
                }

                return (
                    <SettingsSubMenu
                        key={option}
                        hoveredDrawing={hoveredDrawing}
                        title={title}
                        option={option}
                        values={values}
                        asEnum={asEnum}
                    />
                );
            })}
            <TWContextMenuSeparator />
            <TWContextMenuItem
                className="pl-1 flex gap-1.5"
                onSelect={() => {
                    if (hoveredDrawing.last && drawingTool) drawingTool.deleteDrawing(hoveredDrawing.last);
                }}
            >
                <Trash2 className="w-4 h-4" />
                Delete drawing
            </TWContextMenuItem>
        </TWContextMenuContent>
    );
}
