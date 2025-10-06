import { setLineStyle } from '@optionswatch/client/plugins/drawing/helpers/canvas-rendering';
import { LineStyle } from 'lightweight-charts';
import { TailwindColorRecord } from '../../../../../atom/global/theme';

function normalize(value: number, inMin: number, inMax: number, outMin: number, outMax: number) {
    return ((value - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin;
}

export class OptionChartCanvas {
    data: { time: number; value: number }[] = [];
    verticalLines: { time: number }[] = [];
    horizontalLines: { value: number; label: string }[] = [];
    private rangeToFill: { minVal: number; maxVal: number; labelLeft: string; labelRight: string } | null = null;
    canvas: HTMLCanvasElement;
    width: number;
    height: number;
    private crosshairMoveHandler: ((p: number | null) => void) | null = null;
    private getCrosshairPercent: ((val: number) => number) | null = null;

    timeMin: number | null = null;
    timeMax: number | null = null;

    valueMin: number | null = null;
    valueMax: number | null = null;
    crosshairYPosition: number | null = null;

    px = 20;
    pt = -60;
    pb = 60;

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
        this.canvas.addEventListener('mousemove', this.handleMouseMove);
        this.canvas.addEventListener('mouseout', this.handleMouseOut);
        div.appendChild(this.canvas);
    }

    handleMouseMove = (e: MouseEvent) => {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const [time, value] = this.bitmapToPoint(x, y);
        this.crosshairYPosition = value;
        this.draw();
        if (this.crosshairMoveHandler) {
            this.crosshairMoveHandler(value);
        }
    };

    handleMouseOut = () => {
        this.crosshairYPosition = null;
        this.draw();
        if (this.crosshairMoveHandler) {
            this.crosshairMoveHandler(null);
        }
    };

    bitmapToPoint(x: number, y: number): [number, number] {
        return [
            normalize(x, 0 + this.px, this.width - this.px, this.timeMin!, this.timeMax!),
            normalize(y, this.height - this.pb, 0 + this.pt, this.valueMin!, this.valueMax!)
        ];
    }

    timeToX(time: number) {
        return normalize(time, this.timeMin!, this.timeMax!, 0 + this.px, this.width - this.px);
    }

    valueToY(value: number) {
        return normalize(value, this.valueMin!, this.valueMax!, this.height - this.pb, 0 + this.pt);
    }

    pointToBitmapCoordinate(time: number, value: number): [number, number] {
        return [this.timeToX(time), this.valueToY(value)];
    }
    // setMax(max: number) {
    //     this.maxProfit = max
    // }
    // setMin(min: number) {
    //     this.maxLoss = min
    // }
    set(data: { time: number; value: number }[], maxProfit: number, maxLoss: number) {
        this.data = data
            .map((row) => ({ ...row, value: row.value >= 0 ? row.value : 0 }))
            .toSorted((a, b) => a.value - b.value || a.time - b.time);

        const largest = Math.max(...this.data.map((d) => Math.abs(d.time)));
        this.timeMin = -largest;
        this.timeMax = largest;

        if (maxProfit != Infinity && maxLoss != -Infinity) {
            const realLarge = Math.max(Math.abs(maxProfit), Math.abs(maxLoss));

            this.timeMin = -realLarge;
            this.timeMax = realLarge;
        }
        // this.timeMin = Math.min(...this.data.map((d) => d.time));
        // this.timeMax = Math.max(...this.data.map((d) => d.time));
        this.valueMin = Math.min(...this.data.map((d) => d.value));
        this.valueMax = Math.max(...this.data.map((d) => d.value));
        // this.updateVisibleRange(0, this.data.length - 1);
    }

    setTimeScale(start: number, end: number) {
        this.timeMin = Math.min(start, end);
        this.timeMax = Math.max(start, end);
    }

    setPriceRange(start: number, end: number) {
        this.valueMin = Math.min(start, end);
        this.valueMax = Math.max(start, end);
    }

    setBottomPadding(padding: number) {
        this.pb = 60 + padding;
    }

    updateCrosshair(price: number | null) {
        this.crosshairYPosition = price;
        this.draw();
    }

    subscribeCrosshairMove(handler: (p: number | null) => void) {
        this.crosshairMoveHandler = handler;
    }

    unsubscribeCrosshairMove() {
        this.crosshairMoveHandler = null;
    }

    // private get visibleData() {
    //     return this.data.slice(this.visibleRange.from, this.visibleRange.to);
    // }

    // private updateVisibleRange(from, to) {
    //     this.visibleRange = { from, to };
    //     this.timeMin = this.visibleData[0].time;
    //     this.timeMax = this.visibleData[this.visibleData.length - 1].time;
    //     this.valueMin = Math.min(...this.visibleData.map((d) => d.low)) - 20;
    //     this.valueMax = Math.max(...this.visibleData.map((d) => d.high));
    //     this.draw(this.canvas.getContext('2d'));
    // }

    // setCandles(data) {
    //     this.data = data;

    //     this.updateVisibleRange(this.data.length - 30, this.data.length);

    //     this.draw(this.canvas.getContext('2d'));
    // }

    draw() {
        const ctx = this.canvas.getContext('2d');
        if (!ctx) return;
        ctx.clearRect(0, 0, this.width, this.height);

        this.drawFillRange(ctx);
        this.drawLine(ctx);
        this.drawVerticalLines(ctx);
        this.drawHorizontalLines(ctx);

        this.drawCrosshair(ctx);

        // this.drawXAxis(ctx);
        // this.drawYAxis(ctx);
    }

    private drawCrosshair(ctx: CanvasRenderingContext2D) {
        if (!this.crosshairYPosition) return;

        // find the two points that the crosshair is between
        const idx1 = this.data.findIndex((row) => row.value > this.crosshairYPosition!);
        const [p1, p2] = [this.data[idx1 - 1], this.data[idx1]];
        if (!p1 || !p2) return;
        // interpolate the time
        const time = normalize(this.crosshairYPosition, p1.value, p2.value, p1.time, p2.time);

        const [x, y] = this.pointToBitmapCoordinate(time, this.crosshairYPosition);

        ctx.beginPath();
        ctx.strokeStyle = this.twColors['--color-palette-gray-500'];
        ctx.fillStyle = this.twColors['--color-palette-white'];
        ctx.lineWidth = 1;
        setLineStyle(ctx, LineStyle.LargeDashed);
        ctx.moveTo(0, y);
        ctx.lineTo(x, y);
        ctx.stroke();
        setLineStyle(ctx, LineStyle.Solid);

        ctx.beginPath();
        ctx.arc(x, y, 5, 0, 2 * Math.PI);
        ctx.fill();

        const timeStr = '$' + time.toFixed(0);
        const pct = this.getCrosshairPercent ? this.getCrosshairPercent(time) : 0;
        const pctStr = `${pct.toFixed(0)}%`;
        ctx.font = 'bold 16px Inter';
        const width = Math.max(ctx.measureText(timeStr).width, ctx.measureText(pctStr).width);

        ctx.beginPath();
        ctx.fillStyle = this.twColors['--color-palette-black'];
        ctx.roundRect(6, y + 8, width + 34, 50, 6);
        ctx.fill();
        // Add border
        ctx.strokeStyle = this.twColors['--color-palette-gray-700'];
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.beginPath();

        ctx.fillStyle = this.twColors['--color-palette-white'];
        ctx.font = '500 14px Inter';
        ctx.textAlign = 'center';
        const tooltipCenterX = (width + 34) / 2;
        ctx.fillText(timeStr, tooltipCenterX, y + 30);
        ctx.fillStyle =
            time > 0 ? this.twColors['--color-palette-green-400'] : this.twColors['--color-palette-red-400'];
        ctx.fillText(pctStr, tooltipCenterX, y + 50);

        ctx.fill();
    }

    setHeight(height: number) {
        const pixelRatio = window.devicePixelRatio;
        this.canvas.height = height * pixelRatio;
        this.height = height;
        this.canvas.style.height = height + 'px';
        this.canvas.getContext('2d')?.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        this.draw();
    }

    private drawVerticalLines(ctx: CanvasRenderingContext2D) {
        ctx.beginPath();
        ctx.lineWidth = 1;
        ctx.strokeStyle = this.twColors['--color-palette-gray-500'];
        for (const line of this.verticalLines) {
            ctx.moveTo(...this.pointToBitmapCoordinate(line.time, this.valueMin! < 0 ? 0 : this.valueMin!));
            ctx.lineTo(...this.pointToBitmapCoordinate(line.time, this.valueMax!));
        }
        ctx.stroke();
    }

    private drawHorizontalLines(ctx: CanvasRenderingContext2D) {
        if (this.timeMin == null || this.timeMax == null) return;
        ctx.beginPath();
        ctx.lineWidth = 1;
        ctx.strokeStyle = this.twColors['--color-palette-gray-500'];
        ctx.fillStyle = this.twColors['--color-palette-gray-500'];
        ctx.font = '12px Inter';
        for (const line of this.horizontalLines) {
            const y = this.valueToY(line.value);
            ctx.moveTo(0, y);
            ctx.lineTo(this.width, y);
            ctx.fillText(line.label, this.timeToX(this.timeMin) + 10, this.valueToY(line.value) - 5);
        }
        ctx.stroke();
    }

    fillRange(val1: number, val2: number, labelLeft: string, labelRight: string) {
        this.rangeToFill = { minVal: Math.min(val1, val2), maxVal: Math.max(val1, val2), labelLeft, labelRight };
    }

    private drawFillRange(ctx: CanvasRenderingContext2D) {
        if (!this.rangeToFill) return;
        const [y1, y2] = [this.valueToY(this.rangeToFill.minVal), this.valueToY(this.rangeToFill.maxVal)];
        ctx.roundRect(0, y2, this.width, y1 - y2, 6);
        ctx.fillStyle = '#091728';
        ctx.fill();
        ctx.fillStyle = this.twColors['--color-palette-blue-400'];
        ctx.font = '500 12px Inter';
        ctx.fillText(this.rangeToFill.labelLeft, 52, y1 - 12);
        ctx.fillText(this.rangeToFill.labelRight, this.width - 24, y1 - 12);
    }

    setGetCrosshairPercent(handler: (val: number) => number) {
        this.getCrosshairPercent = handler;
    }

    // drawXAxis(ctx) {
    //     const height = 30;
    //     const fontSize = 12;

    //     ctx.fillStyle = '#363A46';
    //     ctx.fillRect(0, this.height - height, this.width, height);

    //     ctx.font = fontSize + 'px Arial';
    //     ctx.fillStyle = 'white';

    //     for (const row of this.visibleData) {
    //         const x = this.timeToX(row.time);

    //         ctx.fillText(row.time, x, this.height + fontSize - 26);
    //     }
    // }

    // drawYAxis(ctx) {
    //     const width = 30;

    //     ctx.fillStyle = '#363A46';
    //     ctx.fillRect(this.width - width, 0, width, this.height);

    //     ctx.font = '12px Arial';
    //     ctx.fillStyle = 'white';

    //     for (const row of this.visibleData) {
    //         const y = this.valueToY(row.value);

    //         ctx.fillText(row.value, this.width - 26, y);
    //     }
    // }

    cleanup() {
        this.canvas.remove();
    }

    addVerticalLine(time: number) {
        this.verticalLines.push({ time });
    }

    addHorizontalLine(value: number, label: string) {
        this.horizontalLines.push({ value, label });
    }

    clearHorizontalLines() {
        this.horizontalLines = [];
    }

    drawLine(ctx: CanvasRenderingContext2D) {
        if (!this.data || this.data.length == 0) return;

        ctx.beginPath();
        ctx.moveTo(...this.pointToBitmapCoordinate(this.data[0].time, this.data[0].value));

        const firstPointThatIsNotZero = this.data.find((d) => !Number.isNaN(d.time) && d.time != 0);
        if (!firstPointThatIsNotZero) {
            return;
            // throw new Error('All chart points are zero.');
        }
        let aboveZero = firstPointThatIsNotZero.time > 0;

        let startPoint = this.data[0];
        for (let i = 1; i < this.data.length; i++) {
            const currentRow = this.data[i];

            ctx.lineTo(...this.pointToBitmapCoordinate(currentRow.time, currentRow.value));
            if (currentRow.time == 0 || i == this.data.length - 1) {
                ctx.lineWidth = 2;
                ctx.strokeStyle = aboveZero
                    ? this.twColors['--color-palette-green-400']
                    : this.twColors['--color-palette-red-400'];

                ctx.stroke();

                ctx.lineTo(...this.pointToBitmapCoordinate(0, currentRow.value));
                ctx.lineTo(...this.pointToBitmapCoordinate(0, startPoint.value));
                ctx.fillStyle = aboveZero ? '#01BF7326' : '#E4285526';
                ctx.fill();

                aboveZero = !aboveZero;
                startPoint = currentRow;
                ctx.beginPath();
                ctx.moveTo(...this.pointToBitmapCoordinate(currentRow.time, currentRow.value));
            }
        }
    }
}
