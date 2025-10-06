import { RawBarChartScreenerRecord, TrendsAiVersion } from '@optionswatch/common';
import { PaginatedQuery } from './dto';

export class SaveScreenerDataDTO {
    readonly data: Array<RawBarChartScreenerRecord>;
}

export class BreakOutQuery {
    readonly date?: string;
}

export class ScreenerDataQuery extends PaginatedQuery {
    readonly exclude_earnings?: 'only' | 'exclude';
    readonly watchlist_id?: string;
    readonly trend_alert_type?: string;
    readonly trends_ai_version?: TrendsAiVersion;
    readonly trends_ai_perf_filter?: 't' | 'f';
    readonly trends_ai_chart?: string;
}
