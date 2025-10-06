import logging
import math
from dataclasses import asdict
from typing import Tuple, Dict, Type, Any, cast

import numpy as np
import pandas as pd
import vectorbtpro as vbt
from pandas.tseries.frequencies import to_offset

from src.common import ModelMetadata, Fetcher, Postgres
from src.common.constant import ModelVersion
from src.model.metadata_store import MetaDataStore
from src.model.prediction_store import PredictionStore


def get_months_span(data: vbt.Data) -> float:
    return cast(float, data.stats()["Total Duration"].days / 30)


def train_test_split(data: vbt.Data) -> vbt.Splitter:
    months_span = get_months_span(data)
    TRAIN = min(math.floor(months_span / 2), 8)
    TEST = min(math.floor(months_span / 2), 8)
    EVERY = 3
    OFFSET = "MS"
    return vbt.Splitter.from_ranges(
        data.index,
        every=f"{EVERY}{OFFSET}",
        lookback_period=f"{TRAIN + TEST}{OFFSET}",
        split=(
            vbt.RepFunc(lambda index: index < index[0] + TRAIN * to_offset(OFFSET)),
            vbt.RepFunc(lambda index: index >= index[0] + TRAIN * to_offset(OFFSET)),
        ),
        set_labels=["train", "test"],
    )


def run_strategy(
    data: vbt.Data, strategy_class: Type[vbt.IndicatorBase], **kwargs: Any
) -> Tuple[vbt.Portfolio, pd.Series]:
    high = data.get("High")
    low = data.get("Low")
    close = data.get("Close")
    res = strategy_class.run(high, low, close, **kwargs)
    entries = (res.combined_signal.shift(1) == 0) & (res.combined_signal == 1)
    exits = (res.combined_signal.shift(1) == 1) & (res.combined_signal == 0)
    combined_signal = res.combined_signal.copy()
    entry_indices = np.where(entries)[0]
    exit_indices = np.where(exits)[0]
    combined_signal.iloc[exit_indices] = -2
    combined_signal.iloc[entry_indices] = 2
    pf = vbt.Portfolio.from_signals(close=close, entries=entries, exits=exits, freq="1D")
    return pf, combined_signal


def strategy_objective(data: vbt.Data, strategy_class: Type[vbt.IndicatorBase], **kwargs: Any) -> float:
    pf = run_strategy(data, strategy_class, **kwargs)[0]
    return cast(float, pf.sharpe_ratio)


def get_backtest_summary(
    symbol: str, portfolio: vbt.Portfolio, best_params: Dict[str, Any], compute_recent_only: bool = False
) -> ModelMetadata:
    all_returns = portfolio.returns
    recent_returns = all_returns
    recent_trends_ai_returns = recent_returns.sum()
    recent_start_date, recent_end_date = recent_returns.index[0], recent_returns.index[-1]
    last_price = portfolio.close.loc[recent_end_date]
    price_before = portfolio.close.loc[recent_start_date]
    recent_buy_and_hold_returns = (last_price - price_before) / price_before
    if compute_recent_only:
        return ModelMetadata(
            symbol=symbol,
            recent_trends_ai_returns=recent_trends_ai_returns,
            recent_buy_and_hold_returns=recent_buy_and_hold_returns,
            recent_start_date=str(recent_start_date.date()),
            recent_end_date=str(recent_end_date.date()),
            recent_best_params=best_params,
        )
    portfolio_stats = portfolio.stats()
    backtest_start_date = str(portfolio_stats["Start Index"].date())
    backtest_end_date = str(portfolio_stats["End Index"].date())
    backtest_trends_ai_sharpe = portfolio_stats["Sharpe Ratio"]
    backtest_trends_ai_returns = portfolio_stats["Total Return [%]"] / 100
    backtest_buy_and_hold_returns = portfolio_stats["Benchmark Return [%]"] / 100
    return ModelMetadata(
        symbol=symbol,
        backtest_trends_ai_returns=backtest_trends_ai_returns,
        backtest_trends_ai_sharpe=backtest_trends_ai_sharpe,
        backtest_buy_and_hold_returns=backtest_buy_and_hold_returns,
        backtest_start_date=backtest_start_date,
        backtest_end_date=backtest_end_date,
        backtest_best_params=best_params,
        recent_trends_ai_returns=recent_trends_ai_returns,
        recent_buy_and_hold_returns=recent_buy_and_hold_returns,
        recent_start_date=str(recent_start_date.date()),
        recent_end_date=str(recent_end_date.date()),
        recent_best_params=best_params,
    )


def post_train(strategy_class: Type[vbt.IndicatorBase], model_version: ModelVersion) -> None:
    record_list = MetaDataStore(model_version=model_version).get_all()
    postgres = Postgres()
    for record in record_list:
        symbol = record.symbol
        try:
            best_params = record.backtest_best_params
            data = Fetcher(symbol).get_data()
            if best_params is None:
                logging.info("[%s] NO BEST PARAMS FOUND. SKIPPING...", symbol)
                continue
            final_pf, combined_signal = run_strategy(data, strategy_class, **best_params)
            backtest_summary = get_backtest_summary(symbol, final_pf, best_params)
            prediction_store = PredictionStore(model_version, postgres)
            prediction_store.overwrite_one(symbol, combined_signal, metadata=asdict(backtest_summary))
        except Exception as e:
            logging.error("[%s] POST-TRAIN ERROR: %s", symbol, str(e))
            continue
