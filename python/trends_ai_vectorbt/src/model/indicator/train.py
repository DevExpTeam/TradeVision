import logging
import time
from typing import Dict, Type, Any, Optional, cast

import vectorbtpro as vbt

from src.common import Fetcher, ModelMetadata, Postgres
from src.common.constant import ModelVersion, GridSearchParam
from src.model.backtest import get_backtest_summary, train_test_split, strategy_objective, run_strategy, get_months_span
from src.model.metadata_store import MetaDataStore

logging.basicConfig(level=logging.INFO)


def cv_best_indicator_param(
    data: vbt.RemoteData, strategy_class: Type[vbt.IndicatorBase], gridsearch_dict: GridSearchParam
) -> Dict[str, Any]:
    def f(data: vbt.RemoteData, **kwargs: Any) -> float:
        return strategy_objective(data, strategy_class, **kwargs)

    strategy_param_objective = vbt.parameterized(
        f,
        merge_func="concat",
        mono_n_chunks="auto",
        execute_kwargs=dict(engine="pathos"),
    )
    strategy_cv_objective = vbt.split(
        strategy_param_objective,
        splitter=train_test_split(data),
        takeable_args=["data"],
        merge_func="concat",
        execute_kwargs=dict(show_progress=True, clear_cache=50, collect_garbage=50),
    )
    sharpe_ratio = strategy_cv_objective(data, **gridsearch_dict)
    cv_res = sharpe_ratio.loc[:, "test"].groupby(list(gridsearch_dict.keys())).mean()
    best_cv_res = cv_res[cv_res == cv_res.max()].reset_index().iloc[0]
    return cast(dict[str, Any], best_cv_res.to_dict())


def indicator_train_one(
    symbol: str,
    strategy_class: Type[vbt.IndicatorBase],
    gridsearch_dict: GridSearchParam,
    save: bool = False,
    metadata_store: Optional[MetaDataStore] = None,
) -> Optional[ModelMetadata]:
    logging.info("[%s] INDICATOR TRAINING ...", symbol)
    data = Fetcher(symbol).get_data()
    months_span = get_months_span(data)
    if months_span < 12:
        logging.info("[%s] NOT ENOUGH DATA POINTS. %d < 12 MONTHS SKIPPING...", symbol, months_span)
        return None
    best_csv_res = cv_best_indicator_param(data, strategy_class, gridsearch_dict)
    best_params = {k: v for k, v in best_csv_res.items() if k != "sharpe_ratio"}
    final_pf, unused_var = run_strategy(data, strategy_class, **best_params)
    record = get_backtest_summary(symbol, final_pf, best_params)
    buy_and_hold_returns = record.backtest_buy_and_hold_returns
    trends_ai_returns = record.backtest_trends_ai_returns
    if trends_ai_returns is not None and buy_and_hold_returns is not None:
        logging.info("[%s] B&H: %s | TRENDSAI: %s", symbol, round(buy_and_hold_returns, 2), round(trends_ai_returns, 2))
        logging.info("[%s] BEST PARAM: %s", symbol, best_params)
        if save and metadata_store:
            metadata_store.save(record)
        return record
    return None


def indicator_train(
    strategy_class: Type[vbt.IndicatorBase],
    gridsearch_dict: GridSearchParam,
    model_version: ModelVersion,
    limit: Optional[int] = None,
    default_screener_list: Optional[list[str]] = None,
    run_after: Optional[str] = None,
):
    logging.info("START EPOCH %s", int(time.time()))
    postgres = Postgres()
    metadata_store = MetaDataStore(model_version)
    screener_list = default_screener_list or postgres.get_symbols(limit=limit, run_after=run_after)
    # chunked_list = chunk_list(screener_list, 100)

    def train_func(symbol: str) -> None:
        try:
            indicator_train_one(
                symbol=symbol,
                strategy_class=strategy_class,
                gridsearch_dict=gridsearch_dict,
                save=True,
                metadata_store=metadata_store,
            )
        except Exception as e:
            logging.error("[%s] INDICATOR TRAINING ERROR: %s", symbol, str(e))

    print(f"""Training {len(screener_list)} symbols...""")
    for symbol in screener_list:
        train_func(symbol)
    # with ThreadPoolExecutor(max_workers=10) as executor:
    #     for screener_sublist in chunked_list:
    #         list(executor.map(train_func, screener_sublist))
