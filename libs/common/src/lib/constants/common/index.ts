export * from './layout';
export * from './table';
export * from './logging';

export const NA_VALUE = 'N/A';
export const DAYS_THRESHOLD_FOR_EVENT = 30;

export enum Role {
    Admin = 'admin',
    User = 'user',
    PaidTierOne = 'subscribed_user'
}
export enum LegalDocumentType {
    TERMS = 'Terms of Service',
    PRIVACY = 'Privacy Policy'
}

export enum Environment {
    PRODUCTION = 'production',
    SANDBOX = 'sandbox',
    LOCAL = 'local'
}

export enum TrendsAlertTypeV3 {
    BEAR = -1,
    NEUTRAL = 0,
    BULL = 1
}

export enum TrendsAlertTypeA0 {
    EXIT = -2,
    EXIT_MINUS = -1,
    NEUTRAL = 0,
    BUY_MINUS = 1,
    BUY = 2,
    HOT = 3,
    BREAKOUT = 4
}

export type TrendsAlertType = TrendsAlertTypeV3 | TrendsAlertTypeA0;

export enum OldTrendsAlertType {
    FLAT = 'flat',
    UP = 'up',
    DOWN = 'down'
}

export enum TrendsAiVersion {
    V3 = 'v3',
    A0 = 'a0'
}

export const TRENDS_AI_AVAILABLE_VERSIONS = [TrendsAiVersion.A0, TrendsAiVersion.V3];
export const TRENDS_AI_EXCLUSION_TICKERS = {
    [TrendsAiVersion.V3]: ['ETSY']
};

// THE LATEST TRENDS AI VERSION SHOULD BE THE FIRST IN THE LIST
export const TRENDS_AI_VERSIONS_CONFIG: Array<{ label: string; value: TrendsAiVersion; description: string }> = [
    {
        label: 'TrendsAI A0',
        description: 'Backtested on >2000 tickers. More precise entry & exit points. Long-only trading',
        value: TrendsAiVersion.A0
    },
    {
        label: 'TrendsAI v.3',
        description: 'General Bullish / Bearish model. Available for ~500 tickers',
        value: TrendsAiVersion.V3
    }
];

export const TOP_5_TICKERS = ['AAPL', 'META', 'TSLA', 'AMZN', 'NVDA'];

export const GROK_AI_TOP_50_TICKERS = [
    'PLTR',
    'PYPL',
    'TSLA',
    'SOFI',
    'NVDA',
    'AMD',
    'GOOG',
    'SPY',
    'SOUN',
    'META',
    'RGTI',
    'MSFT',
    'QQQ',
    'AMZN',
    'OSS',
    'MSTR',
    'KC',
    'SPOT',
    'TEM',
    'KRMD',
    'HIMS',
    'GRAB',
    'TGI',
    'OKLO',
    'EL',
    'AVGO',
    'QBTS',
    'ACHL',
    'TPX',
    'AAPL',
    'VIAV',
    'SHOP',
    'HOOD',
    'BBAI',
    'CRWD',
    'ELF',
    'UBER',
    'BKSY',
    'FUBO',
    'CRM',
    'VST',
    'RCAT',
    'VIX',
    'IONQ',
    'TSM',
    'ATGE',
    'IWM'
];
