import {
    axisDimensionAtom,
    axisOverlayAtom,
    optionLegsAtom,
    rawLegsAtom,
    selectedOptionAtom,
    selectedOptionQAtom,
    stockChartApiAtom,
    strikesAtom,
    visiblePriceRangeAtom
} from '@optionswatch/client/atom/visualizer';
import { TWContextMenu, TWContextMenuTrigger, TWPopover, TWPopoverAnchor } from '@optionswatch/client/ui';
import { AxisOverlayType, NUM_CONTRACTS_UNIT } from '@optionswatch/common';
import { getOptionBuyOrSell, getOptionCallOrPut, getOptionStrike, getOptionWarnings } from '@optionswatch/utils';
import { useAtomValue, useSetAtom } from 'jotai';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ContextMenu } from './context-menu';
import SliderPopup from './popup';
import { TailwindColorRecord, tailwindColorsAtom } from '../../../../../atom/global/theme';

interface LegData {
    strike: number;
    isBuy: boolean;
    clp: 'C' | 'P';
    showWarning?: boolean;
    contractMultiple: number;
}

interface Thumb {
    value: number;
    isBuy: boolean;
    label: string;
    showWarning?: boolean;
    contractMultiple: number;
}

interface Mark {
    value: number;
    asNum?: boolean;
    leftBar: number;
    rightBar: number;
}

const MIN_PX_MARK_DISPLAYED = 10;
const MIN_PX_NUM_DISPLAYED = 20;

function normalize(value, inMin, inMax, outMin, outMax) {
    return ((value - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin;
}

export class StrikeAxisCanvas {
    data: { value: number; leftBar: number; rightBar: number }[] = [];
    thumbs: Thumb[] = [];
    canvas: HTMLCanvasElement;
    width: number;
    height: number;
    mouseOver: Thumb | null = null;
    dragging: Thumb | null = null;
    private thumbChangeHandler: (legs: LegData[]) => void = () => {};
    private thumbClickHandler: (x: number, y: number, index: number) => void = () => {};
    private oldDraggingValue: number | null = null;
    private marks: Mark[] = [];

    private pb = 0;

    valueMin: number | null = null;
    valueMax: number | null = null;

    constructor(private div: HTMLDivElement, private twColors: TailwindColorRecord) {
        const { width, height } = this.div.getBoundingClientRect();
        this.width = width;
        this.height = height;
        this.canvas = document.createElement('canvas');

        const pixelRatio = window.devicePixelRatio;
        this.canvas.width = width * pixelRatio;
        this.canvas.height = height * pixelRatio;
        this.canvas.style.width = width + 'px';
        this.canvas.style.height = height + 'px';
        this.canvas.getContext('2d')?.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        div.appendChild(this.canvas);

        document.body.addEventListener('mousemove', this.mouseMoveHandler);
        this.canvas.addEventListener('mousedown', this.mouseDownHandler);
        document.body.addEventListener('mouseup', this.mouseUpHandler);

        // touch screen handlers
        document.body.addEventListener('touchmove', this.touchMoveHandler);
        this.canvas.addEventListener('touchstart', this.touchStartHandler);
        document.body.addEventListener('touchend', this.touchEndHandler);
    }

    private findClosestMark(value: number) {
        return this.marks.reduce((prev, curr) => {
            return Math.abs(curr.value - value) < Math.abs(prev.value - value) ? curr : prev;
        }, this.marks[0]);
    }

    subscribeThumbChange(callback: (legs: LegData[]) => void) {
        this.thumbChangeHandler = callback;
    }

    subscribeThumbClick(callback: (x: number, y: number, index: number) => void) {
        this.thumbClickHandler = callback;
    }

    mouseMoveHandler = (e: MouseEvent) => {
        const clientRect = this.canvas.getBoundingClientRect();
        const [mouseX, mouseY] = [e.clientX - clientRect.left, e.clientY - clientRect.top];
        this.moveHandler(mouseX, mouseY);
    };

    touchMoveHandler = (e: TouchEvent) => {
        const touch = e.touches[0];
        const clientRect = this.canvas.getBoundingClientRect();
        const [touchX, touchY] = [touch.clientX - clientRect.left, touch.clientY - clientRect.top];
        this.moveHandler(touchX, touchY);
    };

    setHeight(height: number) {
        const pixelRatio = window.devicePixelRatio;
        this.canvas.height = height * pixelRatio;
        this.height = height;
        this.canvas.style.height = height + 'px';
        this.canvas.getContext('2d')?.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        this.draw();
    }

    private moveHandler(mouseX: number, mouseY: number) {
        if (this.dragging) {
            const newValue = this.findClosestMark(this.yToValue(mouseY + 5)).value;
            const oldValue = this.dragging.value;
            const draggingIndex = this.thumbs.indexOf(this.dragging);

            const newThumbs = [...this.thumbs];
            newThumbs[draggingIndex] = { ...this.dragging, value: newValue };

            // Ensure the dragging thumb does not cross its neighboring thumbs
            for (let i = 0; i < newThumbs.length; i++) {
                if (i !== draggingIndex) {
                    if (draggingIndex < i && newThumbs[draggingIndex].value > newThumbs[i].value) {
                        newThumbs[draggingIndex].value = newThumbs[i].value;
                    } else if (draggingIndex > i && newThumbs[draggingIndex].value < newThumbs[i].value) {
                        newThumbs[draggingIndex].value = newThumbs[i].value;
                    }
                }
            }

            // Update the dragging thumb with the new value
            this.dragging.value = newThumbs[draggingIndex].value;
            this.dragging.label = this.dragging.value + this.dragging.label.at(-1)!;
            if (oldValue !== newValue) {
                this.draw();
                this.thumbChangeHandler(
                    this.thumbs.map((t) => ({
                        strike: t.value,
                        isBuy: t.isBuy,
                        clp: t.label.at(-1) as 'C' | 'P',
                        contractMultiple: t.contractMultiple
                    }))
                );
            }

            // Check if the active thumb needs to be updated
            const crossedThumbIndexes = newThumbs
                .map((thumb, idx) =>
                    idx !== draggingIndex &&
                    ((oldValue < thumb.value && newValue >= thumb.value) ||
                        (oldValue > thumb.value && newValue <= thumb.value))
                        ? idx
                        : -1
                )
                .filter((v) => v !== -1);

            if (crossedThumbIndexes.length > 0) {
                const idxToChange = crossedThumbIndexes[0];
                this.dragging = this.thumbs[idxToChange];
                this.canvas.style.cursor = 'grabbing';
            } else {
                this.canvas.style.cursor = 'grabbing';
            }
            return;
        }

        for (const thumb of this.thumbs) {
            const { x, y, width, height } = this.getThumbBox(thumb);
            if (mouseX > x && mouseX < x + width && mouseY > y && mouseY < y + height) {
                this.canvas.style.cursor = 'grab';
                this.mouseOver = thumb;
                return;
            }
        }
        this.mouseOver = null;

        if (mouseX > 0 && mouseX < this.width && mouseY > 0 && mouseY < this.height) {
            this.canvas.style.cursor = 'default';
        }
    }

    touchStartHandler = (e: TouchEvent) => {
        const touch = e.touches[0];
        const clientRect = this.canvas.getBoundingClientRect();
        const [touchX, touchY] = [touch.clientX - clientRect.left, touch.clientY - clientRect.top];
        for (const thumb of this.thumbs) {
            const { x, y, width, height } = this.getThumbBox(thumb);
            if (touchX > x && touchX < x + width && touchY > y && touchY < y + height) {
                this.mouseOver = thumb;
                this.dragging = this.mouseOver;
                this.oldDraggingValue = this.dragging.value;
                return;
            }
        }
        this.mouseOver = null;
    };

    touchEndHandler = (e: TouchEvent) => {
        if (!this.dragging) return;
        if (this.oldDraggingValue == this.dragging.value && this.thumbClickHandler) {
            const touch = e.touches[0];
            if (!touch) return;
            // we didn't move anything, so show the popup
            this.thumbClickHandler(touch.clientX, touch.clientY, this.thumbs.indexOf(this.dragging));
        }
        this.dragging = null;
        this.oldDraggingValue = null;
        this.canvas.style.cursor = 'grab';
    };

    mouseDownHandler = (e: MouseEvent) => {
        if (!this.mouseOver) return;
        this.dragging = this.mouseOver;
        this.oldDraggingValue = this.dragging.value;
        this.canvas.style.cursor = 'grabbing';
    };

    mouseUpHandler = (e: MouseEvent) => {
        if (!this.dragging) return;
        if (this.oldDraggingValue == this.dragging.value && this.thumbClickHandler) {
            // we didn't move anything, so show the popup
            this.thumbClickHandler(e.clientX, e.clientY, this.thumbs.indexOf(this.dragging));
        }
        this.dragging = null;
        this.oldDraggingValue = null;
        this.canvas.style.cursor = 'grab';
    };

    // mouseOutHandler = (e: MouseEvent) => {
    //     this.mouseOver = null;
    //     this.dragging = null;
    //     document.body.style.cursor = 'default';
    // };

    getMarkAt(y: number) {
        const clientRect = this.canvas.getBoundingClientRect();
        const mouseY = y - clientRect.top;

        return this.findClosestMark(this.yToValue(mouseY));
    }

    valueToY(value: number) {
        return normalize(value, this.valueMin, this.valueMax, this.height - this.pb, 0);
    }

    yToValue(y: number) {
        return normalize(y, this.height - this.pb, 0, this.valueMin, this.valueMax);
    }

    setMarks(data: { value: number; leftBar: number; rightBar: number }[]) {
        this.data = data;
        this.calculateMarks();
    }

    private calculateMarks() {
        if (this.valueMin === null || this.valueMax === null || !this.data || this.data.length == 0) return;

        const visibleData = this.data;

        const ppdRaw = this.height / (this.valueMax - this.valueMin);
        const roundedPpd = Math.round(ppdRaw);
        const ppd = roundedPpd == 0 ? ppdRaw : roundedPpd;

        this.marks = [];

        let currentRefStrike = this.data[0].value;
        let numberRefStrike = this.data[0].value;

        this.marks.push({ ...this.data[0], asNum: true });

        for (const mark of visibleData) {
            const pxDiffFromLast = (mark.value - currentRefStrike) * ppd;
            const pxDiffFromLastNum = (mark.value - numberRefStrike) * ppd;
            if (pxDiffFromLast < MIN_PX_MARK_DISPLAYED) continue;

            if (pxDiffFromLast >= MIN_PX_NUM_DISPLAYED) {
                this.marks.push({ ...mark, asNum: true });
                currentRefStrike = mark.value;
                numberRefStrike = mark.value;
                continue;
            }

            if (pxDiffFromLast < MIN_PX_NUM_DISPLAYED) {
                if (pxDiffFromLastNum >= MIN_PX_NUM_DISPLAYED) {
                    this.marks.push({ ...mark, asNum: true });
                    currentRefStrike = mark.value;
                    numberRefStrike = mark.value;
                } else {
                    this.marks.push({ ...mark, asNum: false });
                    currentRefStrike = mark.value;
                }
            }
        }
    }

    setThumbs(thumbs: LegData[]) {
        if (this.thumbs.length == thumbs.length) {
            for (let i = 0; i < thumbs.length; i++) {
                this.thumbs[i].value = thumbs[i].strike;
                this.thumbs[i].isBuy = thumbs[i].isBuy;
                this.thumbs[i].label = `${thumbs[i].strike}${thumbs[i].clp}`;
                this.thumbs[i].showWarning = thumbs[i].showWarning;
                this.thumbs[i].contractMultiple = thumbs[i].contractMultiple;
            }
        } else {
            this.thumbs = thumbs.map((thumb) => ({
                value: thumb.strike,
                isBuy: thumb.isBuy,
                label: `${thumb.strike}${thumb.clp}`,
                showWarning: thumb.showWarning,
                contractMultiple: thumb.contractMultiple
            }));
        }
    }

    setPriceRange(min: number, max: number) {
        this.valueMin = min;
        this.valueMax = max;
        this.calculateMarks();
    }

    setBottomPadding(padding: number) {
        this.pb = padding;
    }

    draw() {
        if (!this.marks || this.marks.length == 0) return;
        const ctx = this.canvas.getContext('2d');
        if (!ctx) return;
        ctx.clearRect(0, 0, this.width, this.height);
        this.drawMarks(ctx);
        this.drawThumbs(ctx);
    }

    // this returns true if the thumb is overlapping, and if it is the thumb on top
    private isOverlapping(
        y: number,
        isBuy: boolean,
        thumbs: Thumb[],
        thumbBoxes: { x: number; y: number; width: number; height: number; isHidden: boolean }[]
    ) {
        for (let i = 0; i < thumbs.length; i++) {
            const thumb = thumbs[i];
            const box = thumbBoxes[i];
            if (thumb.isBuy == isBuy && y < box.y && box.y - y < 20) {
                return true;
            }
        }
        return false;
    }
    private drawThumbs(ctx: CanvasRenderingContext2D) {
        const sortedThumbs = this.thumbs.toSorted((a, b) => a.value - b.value);
        const thumbBoxes = sortedThumbs.map((thumb) => this.getThumbBox(thumb));

        ctx.font = 'bold 11px Inter';
        for (let i = 0; i < this.thumbs.length; i++) {
            const thumb = sortedThumbs[i];
            const { x, y, width, height, isHidden } = thumbBoxes[i];
            ctx.save();

            const overlap = this.isOverlapping(y, thumb.isBuy, sortedThumbs, thumbBoxes);
            ctx.translate(x - 1, y);

            if (overlap) {
                ctx.beginPath();
                ctx.fillStyle = '#000';
                ctx.roundRect(3, 3, width, height, 5);
                ctx.save();
                ctx.translate(thumb.isBuy ? 3 : 45, -1);
                ctx.rotate((45 * Math.PI) / 180);
                ctx.roundRect(4, 1, 15, 15, 3);
                ctx.fill();
                ctx.restore();
                ctx.fill();
            }

            ctx.beginPath();
            ctx.fillStyle = thumb.isBuy
                ? this.twColors['--color-palette-green-400']
                : this.twColors['--color-palette-red-400'];
            ctx.roundRect(0, 0, width, height, 5);

            if (isHidden) {
                ctx.save();
                ctx.fillStyle = '#fff';
                const [arrowX, arrowY] = [22, y === 0 ? 2 : -10];
                ctx.translate(arrowX, arrowY);
                ctx.rotate((45 * Math.PI) / 180);
                ctx.roundRect(0, 0, 18, 18, 3);
                ctx.fill();
                ctx.restore();
            } else {
                ctx.save();
                ctx.translate(thumb.isBuy ? 3 : 45, -1);
                ctx.rotate((45 * Math.PI) / 180);
                ctx.roundRect(0, 0, 15, 15, 3);
                ctx.fill();
                ctx.restore();
            }

            ctx.fill();
            ctx.font = 'bold 12px Inter';
            const textWidth = ctx.measureText(thumb.label).width;
            let textX = 24 - textWidth / 2;
            const badgeContent = thumb.contractMultiple; // Assuming contractMultiple is a property of thumb
            if (badgeContent && Math.abs(badgeContent) != 1) {
                ctx.save();
                ctx.translate(thumb.isBuy ? 41 : 7, -5);
                ctx.fillStyle = '#1976d2'; // Badge color
                ctx.beginPath();
                ctx.arc(0, 0, 8, 0, Math.PI * 2); // Adjust position as needed
                ctx.fill();

                const badgeText = badgeContent.toString();
                const badgeTextWidth = ctx.measureText(badgeText).width;

                ctx.fillStyle = '#fff'; // Text color
                ctx.font = 'bold 10px Inter';
                ctx.fillText(badgeText, -badgeTextWidth / 2 + 1, 3); // Adjust position for the badge content

                ctx.restore();
            }
            if (thumb.showWarning) {
                ctx.save();
                ctx.translate(12 + -textWidth / 5, 10);
                ctx.fillStyle = '#fff';
                ctx.beginPath();
                ctx.arc(0, 0, 5, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.fillStyle = thumb.isBuy
                    ? this.twColors['--color-palette-green-400']
                    : this.twColors['--color-palette-red-400'];
                ctx.roundRect(-1, -4, 2, 5, 8);
                ctx.roundRect(-1, 2, 2, 2, 8);
                textX += 6;
                ctx.fill();
                ctx.restore();
            }

            ctx.fillStyle = '#fff';
            ctx.fillText(thumb.label, textX, 14);
            ctx.restore();
        }
    }

    private getThumbBox(thumb: { value: number; isBuy: boolean }) {
        const y = this.valueToY(thumb.value);

        const isHidden = y < 0 || y > this.height;
        const finalY = isHidden ? (y < 0 ? 0 : this.height - 20) : y - 14;

        const width = isHidden ? 44 : 48;
        const height = isHidden ? 18 : 20;

        return { x: thumb.isBuy ? 101 : 1, y: finalY, width, height, isHidden };
    }

    cleanup() {
        this.canvas.remove();
    }

    private drawMarks(ctx: CanvasRenderingContext2D) {
        if (!this.marks || this.marks.length == 0) return;

        const longestMark = this.marks.reduce(
            (longest, mark) => (longest.length > mark.value.toString().length ? longest : mark.value.toString()),
            ''
        );

        ctx.font = '14px Inter';

        const { width: longestWidth } = ctx.measureText(longestMark);

        const barHeight = 8;
        for (let i = 0; i < this.marks.length; i++) {
            const mark = this.marks[i];
            const label = mark.asNum ? mark.value.toString() : '-';
            const y = this.valueToY(mark.value);
            const textSize = ctx.measureText(label);

            ctx.fillStyle = 'rgb(108, 110, 120)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.fillText(label, this.width / 2 - textSize.width / 2, this.valueToY(mark.value));

            const leftMax = Math.max(...this.marks.map((row) => row.leftBar));
            const rightMax = Math.max(...this.marks.map((row) => row.rightBar));

            const dataMax = Math.max(leftMax, rightMax);

            const barMax = this.width - longestWidth - 72;

            const leftWidth = normalize(mark.leftBar, 0, dataMax, 0, barMax);
            const rightWidth = normalize(mark.rightBar, 0, dataMax, 0, barMax);

            const xOffset = longestWidth / 2 + 4;

            ctx.beginPath();
            ctx.fillStyle = this.twColors['--color-palette-red-600'];
            ctx.roundRect(this.width / 2 - leftWidth - xOffset, y - barHeight, leftWidth, barHeight, 2);
            ctx.fill();
            ctx.beginPath();
            ctx.fillStyle = this.twColors['--color-palette-green-600'];
            ctx.roundRect(this.width / 2 + xOffset, y - barHeight, rightWidth, barHeight, 2);
            ctx.fill();
        }
    }
}

export function StrikeAxisChart() {
    const chartContainerRef = useRef<HTMLDivElement>(null);
    const [chart, setChart] = useState<StrikeAxisCanvas | null>(null);
    const strikes = useAtomValue(strikesAtom);
    const optionLegs = useAtomValue(optionLegsAtom);
    const setRawLegs = useSetAtom(rawLegsAtom);
    const chain = useAtomValue(selectedOptionAtom);
    const stockChart = useAtomValue(stockChartApiAtom);
    const { minVisiblePrice, maxVisiblePrice } = useAtomValue(visiblePriceRangeAtom) ?? {};
    const { height } = useAtomValue(axisDimensionAtom);
    const [showPopup, setShowPopup] = useState(false);
    const [popupData, setPopupData] = useState({ x: 0, y: 0, index: 0 });
    const { isError, isPending, isLoading } = useAtomValue(selectedOptionQAtom);
    const axisOverlay = useAtomValue(axisOverlayAtom);
    const [mark, setMark] = useState<Mark | null>(null);
    const thumbStrikes = useMemo(
        () =>
            optionLegs?.map((leg) => {
                const { lowOI, lowVol, wideBidAsk } = getOptionWarnings(leg);
                return {
                    strike: getOptionStrike(leg),
                    isBuy: getOptionBuyOrSell(leg) == 'buy',
                    clp: getOptionCallOrPut(leg)[0].toUpperCase() as 'C' | 'P',
                    showWarning: !!lowOI || !!lowVol || !!wideBidAsk,
                    contractMultiple: (leg.quantity?.contracts || 100) / NUM_CONTRACTS_UNIT
                };
            }),
        [optionLegs]
    );
    const twColors = useAtomValue(tailwindColorsAtom);

    const marks = useMemo(() => {
        if (!chain || !chain) return null;

        return Object.keys(chain.calls)
            .map((strike) => {
                const put = chain.puts[strike];
                const call = chain.calls[strike];

                switch (axisOverlay) {
                    case AxisOverlayType.VOLUME:
                        return { value: parseFloat(strike), leftBar: put?.volume ?? 0, rightBar: call?.volume ?? 0 };
                    case AxisOverlayType.OPEN_INTEREST:
                        return {
                            value: parseFloat(strike),
                            leftBar: put?.openInterest ?? 0,
                            rightBar: call?.openInterest ?? 0
                        };
                }
            })
            .toSorted((a, b) => a.value - b.value);
    }, [chain, axisOverlay]);

    const handleThumbChange = (newThumbs: LegData[]) => {
        setRawLegs((prev) =>
            newThumbs.map((thumb, idx) => ({
                ...prev![idx],
                strike: thumb.strike
            }))
        );
    };

    // chart init
    useEffect(() => {
        if (!chartContainerRef.current) return;
        const chart = new StrikeAxisCanvas(chartContainerRef.current, twColors);
        setChart(chart);
        return () => chart.cleanup();
    }, [setChart]);

    // subscribeThumbChange
    useEffect(() => {
        if (!chart || !handleThumbChange) return;
        chart.subscribeThumbChange(handleThumbChange);
    }, [chart, handleThumbChange]);

    const handleThumbClick = useCallback(
        (x: number, y: number, index: number) => {
            setPopupData({ x, y, index });
            setShowPopup(!showPopup);
        },
        [showPopup, setShowPopup, setPopupData]
    );

    // subscribeThumbClick
    useEffect(() => {
        if (!chart || !handleThumbClick) return;
        chart.subscribeThumbClick(handleThumbClick);
    }, [chart, handleThumbClick]);

    // const { show, close, anchorPoint } = useContextMenu(chartContainerRef, () => setMark(null));

    // handle open chart
    // useEffect(() => {
    //     if (!chart || !show) return;
    //     const mark = chart.getMarkAt(anchorPoint.y);
    //     if (!mark) return;
    //     setMark(mark);
    // }, [show, anchorPoint, chart]);

    // set marks
    useEffect(() => {
        if (!marks || !chart) return;
        chart.setMarks(marks);
        chart.draw();
    }, [marks, chart]);

    // set height
    useEffect(() => {
        if (!chart || !height) return;
        chart.setHeight(height - 26);
    }, [height]);

    // set price range
    useEffect(() => {
        if (!chart || !minVisiblePrice || !maxVisiblePrice || !marks) return;
        chart.setPriceRange(minVisiblePrice, maxVisiblePrice);

        if (stockChart && stockChart.panes().length > 1) {
            const secondPaneHeight = stockChart.panes()[1].getHeight();
            chart.setBottomPadding(secondPaneHeight);
        } else {
            chart.setBottomPadding(0);
        }

        chart.draw();
    }, [maxVisiblePrice, minVisiblePrice, chart, marks, stockChart]);

    // set thumbs
    useEffect(() => {
        if (!thumbStrikes || !chart) return;
        chart.setThumbs(thumbStrikes);
        chart.draw();
    }, [thumbStrikes, chart]);

    useEffect(() => {
        if (chart && isPending) {
            chart.setThumbs([]);
            chart.draw();
        }
    }, [isPending]);

    if (isError) {
        return null;
    }

    return (
        <TWPopover open>
            <TWContextMenu>
                <TWPopoverAnchor asChild>
                    <TWContextMenuTrigger asChild>
                        <div
                            ref={chartContainerRef}
                            onContextMenu={(e) => {
                                const mark = chart?.getMarkAt(e.clientY);
                                if (mark) setMark(mark);
                            }}
                            className="relative w-full"
                            style={{
                                height: height ? height - 26 : undefined
                            }}
                        >
                            <span
                                className="not-data-show:pointer-events-none w-full h-full top-0 left-0 absolute bg-palette-black z-50 duration-100 transition-opacity opacity-0 data-show:opacity-40"
                                data-show={isPending || undefined}
                            />
                        </div>
                    </TWContextMenuTrigger>
                </TWPopoverAnchor>

                {showPopup && optionLegs && optionLegs[popupData.index]?.quantity?.details && (
                    <SliderPopup
                        show={showPopup}
                        onClose={() => setShowPopup(false)}
                        coords={popupData}
                        leg={optionLegs[popupData.index]}
                    />
                )}

                <ContextMenu
                    mark={mark} // or whichever mark is relevant
                    setMark={setMark}
                />
            </TWContextMenu>
        </TWPopover>
    );
}
