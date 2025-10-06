export interface DrawingPoint {
    time: number | null;
    logical: number;
    price: number;
}

export interface DrawingJSON {
    type: string;
    id: string;
    points: (DrawingPoint | null)[];
    options: any;
}
