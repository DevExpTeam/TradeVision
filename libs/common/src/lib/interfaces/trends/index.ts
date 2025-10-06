import { TrendsAlertType } from '../../constants';

export type TrendsEmailRecord = {
    symbol: string;
    name: string;
    alert_type?: TrendsAlertType;
    link: string;
};

export type TrendsAiSummary = {
    last_prediction: TrendsAlertType;
    last_prediction_ts: number;
    metadata: TrendsAiMetadata;
};

export type TrendsAiMetadata = {
    symbol: string;
    last_ran?: number;
    test_accuracy?: number;
    test_f1?: number;
    refit_accuracy?: number;
    refit_f1?: number;
    model_version?: string;
    backtest_trends_ai_returns?: number;
    backtest_trends_ai_sharpe?: number;
    backtest_buy_and_hold_returns?: number;
    backtest_start_date?: string;
    backtest_end_date?: string;
    backtest_best_params?: { [key: string]: any };
    recent_trends_ai_returns?: number;
    recent_trends_ai_sharpe?: number;
    recent_buy_and_hold_returns?: number;
    recent_start_date?: string;
    recent_end_date?: string;
    recent_best_params?: { [key: string]: any };
};
