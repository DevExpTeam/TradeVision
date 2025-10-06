import { TrendsAiVersion, TrendsAlertType } from '../common';

export const MASTER_PASSWORD_REDIS_KEY = 'master_password';
export const SATA_EMAIL_DATE_REDIS_KEY = 'last_sata_email_date';
export const TRENDS_LAST_UPDATED_REDIS_KEY = 'trends_ai_last_update';
export const INTEREST_RATE_REDIS_KEY = 'interestRate';
export const SCREENER_TICKER_NAME_REDIS_KEY = 'screener-ticker-name';
export const HOMEPAGE_DATA_REDIS_KEY = 'homepage-data';
export const MOST_RECENT_BREAKOUT_DATE_REDIS_KEY = `most-recent-breakout-date`;
export const BREAKOUT_BY_DAY_REDIS_KEY = (date: string) => `breakout-by-day-${date}`;
export const NEW_EARNINGS_REDIS_KEY = (symbol: string) => `${symbol}-new-earnings`;
export const NEW_DIVIDENDS_REDIS_KEY = (symbol: string) => `${symbol}-new-dividends`;
export const UPCOMING_NEW_EARNINGS_REDIS_KEY = `upcoming-new-earnings`;
export const PRICE_REDIS_KEY = (ticker: string, interval: string, from: string, to: string) =>
    `${interval}-${ticker}-${from}-${to}-daily-price`;
export const PRICE_PARAMS_REDIS_KEY = (ticker: string) => `${ticker}-price-params`;
export const TRENDSAI_PREDICTIONS_REDIS_KEY = (ticker: string, trendsAiVersion: TrendsAiVersion) =>
    `${ticker}-${trendsAiVersion}-predictions`;
export const TRENDSAI_SCREENER_REDIS_KEY = (
    trendsAiVersion: TrendsAiVersion,
    alertTypeList: Array<TrendsAlertType>,
    filterForPerf: string
) => `trendsai_screener-${alertTypeList.join('_')}-${trendsAiVersion}-${filterForPerf}`;

export const NEWS_REDIS_KEY = (ticker: string) => `news_${ticker}`;
export const GROK_SUMMARY_REDIS_KEY = (ticker: string) => `grok_summary_${ticker}`;
export const GROK3_SUMMARY_REDIS_KEY = (ticker: string) => `grok3_summary_${ticker}`;
export const LAST_PRICE_REDIS_KEY = (ticker: string) => `last_price_${ticker}`;
export const GEX_REDIS_KEY = (ticker: string) => `gex_${ticker}`;
export const CHAIN_REDIS_KEY = (ticker: string, expirationDate: string, suffix: string) =>
    `${ticker}-${expirationDate}-chain-${suffix}`;
export const EXPIRATION_DATES_REDIS_KEY = (ticker: string, suffix: string) => `${ticker}-expiration-dates-${suffix}`;
export const STRIKES_REDIS_KEY = (ticker: string, expirationDate: string, suffix: string) =>
    `${ticker}-${expirationDate}-strikes-${suffix}`;
export const LATEST_CANDLE_REDIS_KEY = (ticker: string, interval: string) => `${interval}-${ticker}-latest-candle`;
