import { useAtom, useSetAtom } from 'jotai';
import { useEffect, useRef } from 'react';
import { initialTickerEAtom, visualizerHoveredAtom } from '../../../atom/visualizer/common/effect/base';
import Tabbar from '../../layout/tabbar';
import Charts from '../../pages/charts';

function DesktopVisualizer() {
    useAtom(initialTickerEAtom);

    const visualizerContainerRef = useRef<HTMLDivElement>(null);
    const setVisualizerHovered = useSetAtom(visualizerHoveredAtom);
    const onMouseOver = () => setVisualizerHovered(true);
    const onMouseOut = () => setVisualizerHovered(false);
    useEffect(() => {
        visualizerContainerRef.current?.addEventListener('mouseover', onMouseOver);
        visualizerContainerRef.current?.addEventListener('mouseout', onMouseOut);
        return () => {
            visualizerContainerRef.current?.removeEventListener('mouseover', onMouseOver);
            visualizerContainerRef.current?.removeEventListener('mouseout', onMouseOut);
        };
    });

    return (
        <>
            <div
                ref={visualizerContainerRef}
                className="flex relative top-2 left-2 w-[calc(100vw-8px-56px)] h-[calc(100vh-16px)]"
            >
                <Charts />
            </div>
            <Tabbar isVisualizer />
        </>
    );
}

export default DesktopVisualizer;
