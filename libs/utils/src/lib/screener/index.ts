import { TrendsAlertType, ScreenerCol, ScreenerRecord } from '@optionswatch/common';
import { type ScreenerEntity } from '@optionswatch/entities';

export const mapScreenerRecord = (
    screener: ScreenerEntity,
    watchlistIdArr?: Array<{ watchlistId: string; color: string }>,
    alertType?: TrendsAlertType
): ScreenerRecord => {
    const record: ScreenerRecord = {
        [ScreenerCol.ID]: screener.symbol,
        [ScreenerCol.NAME]: screener.name,
        [ScreenerCol.SECURITY_TYPE]: screener.security_type,
        [ScreenerCol.STOCK_PRICE]: screener.stock_price_current!,
        [ScreenerCol.STD_DEV]: screener.standard_deviation,
        [ScreenerCol.OPTIONS_VOL]: screener.options_volume,
        [ScreenerCol.PUT_CALL_OPTIONS_RATIO]: screener.put_call_options_ratio,
        [ScreenerCol.OI]: screener.open_interest,
        [ScreenerCol.IV_PERCENTILE]: screener.iv_percentile_1_yr,
        [ScreenerCol.MARKET_CAP]: screener.market_cap,
        [ScreenerCol.PERCENT_CHANGE]: screener.percent_change,
        [ScreenerCol.BETA]: screener.beta_1_yr,
        [ScreenerCol.WEIGHTED_ALPHA]: screener.weighted_alpha,
        [ScreenerCol.DAYS_FROM_NEXT_DIV]: screener.ex_dividend_date_epoch,
        [ScreenerCol.DAYS_FROM_NEXT_EARNINGS]: screener.next_earnings_date_epoch,
        [ScreenerCol.DAYS_FROM_LAST_EARNINGS]: screener.last_earnings_date_epoch,
        [ScreenerCol.HISTORIC_30D_VOLATILITY]: screener.historic_30d_volatility,
        [ScreenerCol.TREND_ALERT_TYPE]: alertType,
        [ScreenerCol.HAS_OPTIONS]: screener.has_options,
        [ScreenerCol.SUPPORT]: screener.support,
        [ScreenerCol.RESISTANCE]: screener.resistance,
        [ScreenerCol.SECTOR]: screener.sector,
        [ScreenerCol.SUPPORT_LAST_UPDATED]: screener.support_last_updated,
        updatedAt: screener.last_updated_date_epoch!
    };
    if (watchlistIdArr) {
        record.watchlistIdArr = watchlistIdArr;
    }
    return record;
};
