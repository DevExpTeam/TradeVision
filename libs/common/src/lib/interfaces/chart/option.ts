export interface GradientSegment {
    percent: string;
    hexColor: string;
    point: XyCoord;
    opacity: number;
}

export interface XyCoord {
    x: number;
    y: number;
    isBreakEven?: boolean;
}

export interface OptionChartData {
    data: Array<XyCoord>;
    minStrike: number;
    maxStrike: number;
    maxLoss: number;
    maxProfit: number;
    xYMinMax?: { xMin: number; xMax: number; yMin: number; yMax: number };
    breakEvenPointArray: Array<number | undefined>;
    netCreditOrDebit?: number;
    weightedIV?: number;
    estMargin?: number;
    unrealizedLoss?: number;
    initialBreakEvenPointArray: Array<number | undefined>;
}
