import { Transform } from 'class-transformer';
import { IsNotEmpty } from 'class-validator';

export class ScreenerQuery {
    @Transform((val) => Number.parseInt(val.value))
    readonly offset?: number;

    @Transform((val) => Number.parseInt(val.value))
    readonly limit?: number;
}

export class PriceQuery {
    @IsNotEmpty()
    readonly ticker: string;
    readonly interval: string;
    readonly fromDate?: string;
    readonly toDate?: string;
    readonly saveInPopularTickers?: string;
    readonly limit?: number;
}

export class LastPriceQuery {
    @IsNotEmpty()
    readonly ticker: string;

    @Transform((val) => val.value === 'true')
    readonly delayed: boolean;
}

export class EventQuery {
    readonly event_type?: string;
}
