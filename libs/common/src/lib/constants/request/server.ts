export enum ServerEndpoint {
    FED_INTEREST_RATE = '/services/api/fiscal_service/v2/accounting/od/avg_interest_rates',

    CHANGE_TRENDS_EMAIL = '/v1/user/update_sata_email_opt_in',
    UPDATE_COMMISSION = '/v1/user/update-commission',

    CREATE_USER = '/v1/user/create_user',
    GET_USER = '/v1/user/get_user',
    GET_USER_BY_EMAIL = '/v1/user/get_user_by_email',
    GET_TOKEN_BY_EMAIL = '/v1/user/generate_user_token_by_email/yarbond2401@gmail.com',
    GET_USER_BY_FIREBASE_ID = '/v1/user/get_user_by_firebase_id',
    GET_USER_BY_ACCOUNT = '/v1/user/get_user_by_account',
    LINK_ACCOUNT = '/v1/user/link_account',
    CREATE_SESSION = '/v1/user/create_session',
    GET_SESSION_AND_USER = '/v1/user/get_session_and_user',
    UPDATE_SESSION = '/v1/user/update_session',
    DELETE_SESSION = '/v1/user/delete_session',
    UPDATE_USER = '/v1/user/update_user',
    CREATE_VERIFICATION_TOKEN = '/v1/user/create_verification_token',
    USER_VERIFICATION_TOKEN = '/v1/user/use_verification_token',
    APPLY_COUPON_AUTH = '/v1/user/apply_coupon',
    APPLY_COUPON_PUBLIC = '/v1/user/apply_coupon/public',
    UPDATE_USER_SURVEY_DATA = '/v1/user/update_user_survey_data',

    LAST_STOCK_PRICE = '/v1/stocks/last_stock_price',
    GET_OPTIONS_EXPECTED_MOVE = '/v1/options/get_options_expected_move',

    // WATCHLIST ENDPOINTS
    FETCH_WATCHLISTS_PUBLIC = '/v1/watchlist/public',
    FETCH_WATCHLISTS_AUTH = '/v1/watchlist',

    CREATE_WATCHLIST = '/v1/watchlist',
    UPDATE_WATCHLIST_BULK = '/v1/watchlist/bulk_update',
    UPDATE_WATCHLIST = '/v1/watchlist',
    DELETE_WATCHLIST = '/v1/watchlist',

    // WATCHLIST ITEM ENDPOINTS
    FETCH_WATCHLISTS_ITEMS_AUTH = '/v1/watchlist/items',

    ADD_WATCHLIST_ITEMS = '/v1/watchlist/items/stocks/add',
    DELETE_WATCHLIST_ITEM = '/v1/watchlist/:watchlist_id/item/:item_id',
    UPDATE_WATCHLIST_ITEMS = '/v1/watchlist/items/update',

    FETCH_SCREENER_DATA_PUBLIC = '/v1/screener/get_new_screener_data/public',
    FETCH_SCREENER_DATA_AUTH = '/v1/screener/get_new_screener_data',
    GET_BREAKOUT_SCREENER_DATA = '/v1/screener/screener_breakouts',
    GET_RECENT_BREAKOUT_DATES = '/v1/screener/recent_breakout_dates',
    FETCH_SCREENER_TICKER_NAME = '/v1/screener/get_new_screener_ticker_name',
    GET_HOMEPAGE_STOCKS_DATA = '/v1/screener/homepage_new_data',
    GET_POPULAR_TICKERS = '/v1/screener/popular_tickers',
    GET_RECENT_TICKERS = '/v1/screener/recent_tickers',

    TRENDS_LAST_UPDATED = '/v1/trends/last_updated_at',
    TRENDS_PREDICTION_TIME_SERIES = '/v1/trends/all_predictions',
    TRENDS_PREDICTION_SUMMARY = '/v1/trends/summary',

    FETCH_STOCKS_CHART_DATA = '/v1/stocks/get_prices',
    FETCH_STOCKS_CHART_LAST_DAY_DATA = '/v1/stocks/get_prices_last_bar',
    FETCH_STOCKS_CHART_FREE_DATA = '/v1/stocks/get_prices_free',
    LATEST_STOCK_CANDLE = '/v1/stocks/latest_stock_candle',

    FETCH_INTEREST_RATE = '/v1/options/interest_rate',

    FETCH_GEX = '/v1/options/gex/:ticker',
    FETCH_SUPPORT_HISTORY = '/v1/options/support_history/:ticker',

    FETCH_OPTIONS_CHAIN_DATA = '/v1/options/get_options_chain',
    FETCH_DELAYED_OPTIONS_CHAIN_DATA = '/v1/options/get_options_chain_delayed',
    FETCH_OPTIONS_STRIKES = '/v1/options/get_options_strikes',
    FETCH_OPTIONS_EXPIRATION_DATE = '/v1/options/get_options_expiration_dates',

    FETCH_LATEST_OPTIONS_PRICES = '/v1/options/get_latest_options_prices',

    FETCH_UNUSUAL_TRADES = '/v1/options/get_unusual_trades',

    STRIPE_CREATE_CHECKOUT_SESSION = '/v1/payment/create_checkout_session',
    CREATE_BILLING_PORTAL_SESSION = '/v1/payment/create_billing_portal_session',
    CANCEL_SUBSCRIPTIONS = '/v1/payment/cancel_subscriptions',

    SEND_SUPPORT_EMAIL = '/v1/mail/send_support_email',

    SEND_RESET_EMAIL_VERFICATION_CODE = '/v1/user/create_reset_email_verification_code',
    VERIFY_RESET_EMAIL_VERFICATION_CODE = '/v1/user/verify_reset_email_verification_code',
    // SET_RESET_BOUND_EMAIL = '/v1/user/set_reset_bound_email',
    CHANGE_EMAIL_WITHOUT_CONFIRMATION = '/v1/user/update_user_email_without_confirmation',
    CONFIRM_BINDING_EMAIL = '/v1/user/confirm_binding_email',
    CONFIRM_EMAIL = '/v1/user/confirm_email',

    CHECK_EMAIL_CAN_USE = '/v1/user/check_email',
    REGISTER = '/v1/user/register',
    UPDATE_USER_EMAIL_AND_PASSWORD = '/v1/user/update_user_email_and_password',
    ACCOUNT_LOGIN = '/v1/user/account/login',
    SEND_FIND_PASSWORD_VERIFICATION_CODE = '/v1/user/create_find_password_verification_code',
    VERIFY_FIND_PASSWORD_VERIFICATION_CODE = '/v1/user/verify_find_password_verification_code',
    FIND_PASSWORD = '/v1/user/find_password',
    FIND_PASSWORD_AUTHORIZED = '/v1/user/reset_password_authorized',
    CHECK_ACCOUNT_EXISTS = '/v1/user/check_account_exists',
    RESET_PASSWORD = '/v1/user/reset_password',
    SEND_CONFIRM_EMAIL_EMAIL = '/v1/user/send_confirm_email_email',

    APPLY_COUPON_CODE_ACTIVE_USER = '/v1/payment/apply_coupon_active_user',

    GET_STOCKS_EVENTS = '/v1/stocks/events/:ticker',
    GET_STOCKS_NEWS = '/v1/stocks/news/:ticker',
    GET_GROK_NEWS = '/v1/stocks/grok-news/:ticker',

    GET_STOCKS_BREAKOUTS = '/v1/stocks/breakouts/:ticker',

    CREATE_SUBSCRIBE = '/v1/subscribe/',

    // Updates endpoints
    GET_UPDATES = '/v1/updates/',
    RATE_UPDATES_RESOURCE = '/v1/updates/rate/:id',

    DECREMENT_TICKET_ENGAGEMENT = '',
    INCREMENT_TICKET_ENGAGEMENT = '',

    // Drawing Endpoints
    GET_DRAWING_LIST = '/v1/drawings/get',
    CREATE_DRAWING_LIST = '/v1/drawings/create',
    UPDATE_DRAWING_LIST = '/v1/drawings/update',
    DELETE_DRAWING_LIST = '/v1/drawings/delete',

    // Trades Endpoints
    GET_TRADES = '/v1/trades/get',
    CREATE_TRADES_BULK = '/v1/trades/create_bulk',
    CLEAR_ALL_TRADES = '/v1/trades/delete-all',
    DELETE_EXECUTION = '/v1/trades/delete_execution',
    GET_DAILY_PNL = '/v1/trades/get_daily_pnl',
    GET_OPEN_TRADES = '/v1/trades/get_open_trades',
    GET_TRADE_STATS = '/v1/trades/get_trade_stats',
    GET_SINGULAR_TRADE = '/v1/trades/get_singular_trade',
    GET_NUMBER_OF_TRADES = '/v1/trades/get_number_of_trades',
    UNGROUP_EXECUTIONS_FROM_CUSTOM_STRATEGY = '/v1/trades/ungroup_executions_from_custom_strategy',
    GROUP_EXECUTIONS_INTO_CUSTOM_STRATEGY = '/v1/trades/group_executions_into_custom_strategy',
    MOVE_EXECUTIONS_TO_CLOSE = '/v1/trades/move_executions_to_close',

    DELETE_USER = '/v1/user/delete',

    // Tutorials endpoints
    GET_TUTORIALS = '/v1/tutorials/',
    ADD_TUTORIAL_TO_FAVORITE = '/v1/tutorials/add_to_favorites/:id',

    // Tax Endpoints
    CALCULATE_TAX = 'v1/anrok/calculateTax',

    TRACK_FACEBOOK_EVENT = 'v1/facebook/trackEvent',

    //Referral
    CREATE_GET_REFERRAL = 'v1/rewardful/createGetAffiliate',

    // Events enpoints
    GET_ALL_UPCOMING_EVENTS = '/v1/events/get_all_upcoming_events',
    GET_IMPORTANT_UPCOMING_EVENTS = '/v1/events/get_important_upcoming_events'
}
