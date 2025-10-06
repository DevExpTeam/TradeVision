import { drawingToolAtom } from '@optionswatch/client/atom/visualizer/stocks/effect/drawing-tool';
import {
    TWContextMenuItem,
    TWContextMenuSub,
    TWContextMenuSubContent,
    TWContextMenuSubTrigger
} from '@optionswatch/client/ui';
import { TWSlider } from '@optionswatch/client/ui/slider';
import { useAtomValue } from 'jotai';
import { useEffect, useState } from 'react';
import { colorValues } from './settings';

interface RGBAColor {
    r: number;
    g: number;
    b: number;
    a: number;
}

export function toRGBA(color: string, opacity: number): RGBAColor {
    if (!color.startsWith('#')) {
        const split = color.replace(' ', '').split(',');
        return {
            r: parseInt(split[0].slice(5)),
            g: parseInt(split[1]),
            b: parseInt(split[2]),
            a: parseFloat(split[3].slice(0, split[3].length - 1))
        };
    }
    const hexToInt = (color: string): number => parseInt(color, 16);
    return {
        r: hexToInt(color.slice(1, 3)),
        g: hexToInt(color.slice(3, 5)),
        b: hexToInt(color.slice(5, 7)),
        a: opacity
    };
}

export function ColorPickerSubMenu({ hoveredDrawing, option, title }) {
    const drawingTool = useAtomValue(drawingToolAtom);
    const [opacityValue, setOpacityValue] = useState(0);
    useEffect(() => {
        if (!hoveredDrawing.last) return;
        const color = toRGBA(hoveredDrawing.last._options[option], 1);
        setOpacityValue(color.a);
    });

    return (
        <TWContextMenuSub>
            <TWContextMenuSubTrigger className="pl-6.5">{title}</TWContextMenuSubTrigger>
            <TWContextMenuSubContent className="max-w-[200px] v-flex gap-3 p-2">
                <div className="flex flex-wrap gap-2">
                    {colorValues.map((color, index) => {
                        return (
                            <TWContextMenuItem
                                key={index}
                                className="rounded-md w-6 h-6 border-2 border-transparent hover:border-white/90"
                                style={{ backgroundColor: color }}
                                onSelect={(e) => {
                                    if (!hoveredDrawing.last) return;
                                    e.preventDefault();
                                    const rgbaColor = toRGBA(color, opacityValue);
                                    const colorOption = `rgba(${rgbaColor.r},${rgbaColor.g},${rgbaColor.b},${rgbaColor.a})`;
                                    hoveredDrawing.last.applyOptions({ [option]: colorOption });
                                    drawingTool?.fireDrawingChangedCallback();
                                }}
                            />
                        );
                    })}
                </div>
                <div className="flex w-full gap-2 text-xs font-medium">
                    Opacity:
                    <TWSlider
                        className="cursor-pointer"
                        max={1}
                        step={0.001}
                        value={[opacityValue]}
                        onValueChange={([value]) => {
                            if (!hoveredDrawing.last) return;
                            const currentColor = toRGBA(hoveredDrawing.last._options[option], opacityValue);
                            const colorOption = `rgba(${currentColor.r},${currentColor.g},${currentColor.b},${value})`;
                            hoveredDrawing.last.applyOptions({ [option]: colorOption });
                            setOpacityValue(value);
                        }}
                    />
                </div>
            </TWContextMenuSubContent>
        </TWContextMenuSub>
    );
}
