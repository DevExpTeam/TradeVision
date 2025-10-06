import moment from 'moment-timezone';

export const TRADE_JOURNAL_UP_COLOR = '#1EB668';
export const TRADE_JOURNAL_DOWN_COLOR = '#FF2A2A';

export function colorCurrency(amount: number | null | undefined): [string | undefined, 'up' | 'down' | undefined] {
    if (amount == null || amount == undefined) return [undefined, undefined];
    const numberFormat = amount >= 0 ? amount.toFixed(2) : '(' + -amount.toFixed(2) + ')';
    return [`$${numberFormat}`, amount > 0 ? 'up' : amount < 0 ? 'down' : undefined];
}

export function unixAsNYCTime(timestamp: number) {
    return timestamp + moment.unix(timestamp).tz('America/New_York').utcOffset() * 60;
}
