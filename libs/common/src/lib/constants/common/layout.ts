/** Overall Page Settings */
export const DESKTOP_TAB_BAR_WIDTH = 56;
export const EXPANDED_DESKTOP_TAB_BAR_WIDTH = 200;
export const PX_PER_UNIT = 8;
export const MARGIN_BELOW_HEADER_UNIT = 2;
export const MARGIN_Y_BELOW_HEADER = MARGIN_BELOW_HEADER_UNIT * PX_PER_UNIT;
export const MAGIN_X_CONTAINER_UNIT = 4;
export const MAGIN_X_CONTAINER = MAGIN_X_CONTAINER_UNIT * PX_PER_UNIT;

export const INNER_CONTAINER_MAX_WIDTH = 1800;

/** Screener Page Settings */
export const SCREENER_CONTROL_PANEL_HEIGHT = 85;
export const ANNOUNCEMENT_BAR_TEXT = '#1D1F25';
export const ANNOUNCEMENT_BAR_COLOR = '#FFD500';
export const MOBILE_PHONE_ADAPTIVE_WIDTH = 599;

export const TAB_MENU_QUERY = 'tab';
export const TICKER_QUERY = 'ticker';
export const EXPIRATION_QUERY = 'expiration';
export const STRATEGY_QUERY = 'strategy';
export const TRADES_QUERY = 'trades';

export enum TAB_MENU {
    Screener = 'screener',
    Visualizer = 'visualizer',
    Account = 'account',
    Support = 'support',
    Upgrade = 'upgrade',
    Guide = 'guide',
    Smart = 'dark pool',
    Trades = 'trades'
}

export enum MOBILE_PHONE_CHARTS {
    Stocks = 'stocks',
    Options = 'options'
}
