export enum LogType {
    SCRAPER = 'SCRAPER',
    SLACK = 'SLACK',
    SENDGRID = 'SENDGRID',
    STRIPE = 'STRIPE',
    MARKET_UPDATE = 'MARKET_UPDATE',
    TRENDS_EMAIL = 'TRENDS_EMAIL',
    IDLE_CONNECTION = 'IDLE_CONNECTION',
    TRENDS_ALERT = 'TRENDS_ALERT',
    TRENDS_RESULTS = 'TRENDS_RESULTS',
    SUPPORT_RESISTANCE = 'SUPPORT_RESISTANCE',
    EVENTS = 'EVENTS',
    TRADES = 'TRADES',
    GROK3 = 'GROK_3'
}

export const l = (type: LogType, message: string) => {
    console.log(`[${type}] ${message}`);
};
