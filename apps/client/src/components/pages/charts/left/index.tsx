import { leftPanelContainerAtom } from '@optionswatch/client/atom/visualizer';
import StockChart from '@optionswatch/client/components/pages/charts/left/stock-chart';
import { useSetAtom } from 'jotai';
import { useEffect, useRef } from 'react';

function LeftPanel() {
    const leftContainerRef = useRef<HTMLDivElement>(null);
    const setLeftContainer = useSetAtom(leftPanelContainerAtom);
    useEffect(() => {
        setLeftContainer(leftContainerRef.current);
    }, [leftContainerRef.current]);

    return (
        <div ref={leftContainerRef} className="relative flex flex-col flex-1 h-full w-[calc(100%-375px-150px-4px-4px)]">
            <StockChart />
        </div>
    );
}

export default LeftPanel;
