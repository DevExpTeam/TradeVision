import { atomEffect } from 'jotai-effect';
import { IChartApi } from 'lightweight-charts';
import { autoScaleAtom, stockChartApiAtom } from '../../shared';

function getRightAxisCanvas(chart: IChartApi) {
    const rootElement = chart.chartElement();
    const table = rootElement.children[0];
    const chartTR = table.children[0];
    const rightAxisTD = chartTR.children[chartTR.children.length - 1];
    const rightAxisDiv = rightAxisTD.children[0];
    const rightAxisCanvas = rightAxisDiv.children[1];
    return rightAxisCanvas as HTMLCanvasElement;
}

/**
 *   Listens for events on the right axis canvas and updates autoscale atom by simulating the same conditions that cause it to change
 */
export const autoScaleListenerEAtom = atomEffect((get, set) => {
    const chartApi = get(stockChartApiAtom);
    if (!chartApi) return;
    const autoScale = get(autoScaleAtom);

    const onAutoScaleChange = (newValue: boolean) => {
        set.recurse(autoScaleAtom, newValue);
    };

    let mouseIsDown = false;
    let initialY = 0;
    const handleDoubleClick = () => {
        if (autoScale) return;
        onAutoScaleChange(true);
    };

    const handleMouseDown = (e: MouseEvent) => {
        if (!autoScale) return;
        mouseIsDown = true;
        initialY = e.clientY;
    };

    const handleMouseMove = (e: MouseEvent) => {
        if (!autoScale) return;
        if (!mouseIsDown) return;
        handlePointerMove(e.clientY);
    };

    let lastTouchTime = 0;
    const handleTouchStart = (e: TouchEvent) => {
        const time = performance.now();
        if (time - lastTouchTime < 500) handleDoubleClick();
        lastTouchTime = time;
        if (!autoScale) return;
        mouseIsDown = true;
        initialY = e.touches[0].clientY;
    };

    const handleTouchEnd = () => {
        mouseIsDown = false;
    };

    const handleTouchMove = (e: TouchEvent) => {
        if (!autoScale) return;
        if (!mouseIsDown) return;

        handlePointerMove(e.touches[0].clientY);
    };

    const handlePointerMove = (y: number) => {
        // for autoscale to disable, the user must move the mouse at least 5 pixels
        if (Math.abs(y - initialY) < 5) return;
        onAutoScaleChange(false);
    };

    const handleMouseUp = () => {
        mouseIsDown = false;
    };

    const axisElem = getRightAxisCanvas(chartApi);
    axisElem.addEventListener('dblclick', handleDoubleClick);
    axisElem.addEventListener('mousedown', handleMouseDown);
    axisElem.addEventListener('mousemove', handleMouseMove);
    axisElem.addEventListener('mouseup', handleMouseUp);
    axisElem.addEventListener('mouseLeave', handleMouseUp);
    axisElem.addEventListener('touchstart', handleTouchStart);
    axisElem.addEventListener('touchend', handleTouchEnd);
    axisElem.addEventListener('touchmove', handleTouchMove);

    return () => {
        if (!axisElem) return;
        axisElem.removeEventListener('dblclick', handleDoubleClick);
        axisElem.removeEventListener('mousedown', handleMouseDown);
        axisElem.removeEventListener('mousemove', handleMouseMove);
        axisElem.removeEventListener('mouseup', handleMouseUp);
        axisElem.removeEventListener('mouseLeave', handleMouseUp);
        axisElem.removeEventListener('touchstart', handleTouchStart);
        axisElem.removeEventListener('touchend', handleTouchEnd);
        axisElem.removeEventListener('touchmove', handleTouchMove);
    };
});
