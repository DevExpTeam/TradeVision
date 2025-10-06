import argparse
import logging
import time
from concurrent.futures import ThreadPoolExecutor
from typing import Type, Optional

import pandas as pd
import vectorbtpro as vbt
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger
from pytz import timezone

from src.common import Fetcher, chunk_list, ModelMetadata, Postgres
from src.common.constant import ModelVersion
from src.model.backtest import run_strategy, get_backtest_summary
from src.model.metadata_store import MetaDataStore
from src.model.prediction_store import PredictionStore, ScreenerStore


def daily_update(strategy_class: Type[vbt.IndicatorBase], model_version: ModelVersion, test_one: bool) -> None:
    postgres = Postgres()
    prediction_store = PredictionStore(model_version, postgres)
    screener_store = ScreenerStore(postgres)
    metadata_records = MetaDataStore(model_version).get_all()
    start_time = time.time()
    logging.info("UPDATING PREDICTIONS FOR %s SYMBOLS ...", len(metadata_records))

    def get_signal(metadata_record: ModelMetadata) -> Optional[tuple[str, pd.Series, ModelMetadata]]:
        symbol = metadata_record.symbol
        logging.info("***** PREDICTION UPDATE: %s...", symbol)
        best_params = metadata_record.backtest_best_params
        if best_params is None:
            logging.info("[%s] NO BEST PARAMS FOUND. SKIPPING...", symbol)
            return None
        try:
            data = Fetcher(symbol=symbol).get_data()
            final_pf, combined_signal = run_strategy(data, strategy_class, **best_params)
            recent_backtest_summary = get_backtest_summary(symbol, final_pf, best_params, compute_recent_only=True)
            combined_backtest_summary = ModelMetadata(
                symbol=symbol,
                backtest_trends_ai_returns=metadata_record.backtest_trends_ai_returns,
                backtest_trends_ai_sharpe=metadata_record.backtest_trends_ai_sharpe,
                backtest_buy_and_hold_returns=metadata_record.backtest_buy_and_hold_returns,
                backtest_start_date=metadata_record.backtest_start_date,
                backtest_end_date=metadata_record.backtest_end_date,
                backtest_best_params=metadata_record.backtest_best_params,
                recent_trends_ai_returns=recent_backtest_summary.recent_trends_ai_returns,
                recent_buy_and_hold_returns=recent_backtest_summary.recent_buy_and_hold_returns,
                recent_start_date=recent_backtest_summary.recent_start_date,
                recent_end_date=recent_backtest_summary.recent_end_date,
            )
            return symbol, combined_signal, combined_backtest_summary
        except Exception as e:
            logging.error("[%s] PREDICTION UPDATE ERROR: %s", symbol, str(e))
            return None

    if not test_one:
        chunked_list = chunk_list(metadata_records, 100)
        combined_signal_tuples = []
        with ThreadPoolExecutor(max_workers=30) as executor:
            for metadata_record_sublist in chunked_list:
                tuple_list = list(executor.map(get_signal, metadata_record_sublist))
                for t in tuple_list:
                    if t is not None:
                        combined_signal_tuples.append(t)
        combined_signal_map = {
            symbol: (combined_signal, combined_summary)
            for symbol, combined_signal, combined_summary in combined_signal_tuples
        }
    else:
        combined_signal_map = {}
        first_metadata_record = [row for row in metadata_records if row.symbol == "META"][0]
        payload = get_signal(first_metadata_record)
        if payload is None:
            return None
        symbol, combined_signal, combined_summary = payload
        combined_signal_map[symbol] = (combined_signal, combined_summary)
    prediction_store.update_all(combined_signal_map)
    screener_store.update_all(combined_signal_map)
    end_time = time.time()
    logging.info("TOOK %s s", int(end_time - start_time))


def run_scheduler(strategy_class: Type[vbt.IndicatorBase], model_version: ModelVersion) -> None:
    scheduler = BackgroundScheduler()
    trigger_1 = CronTrigger(hour=8, minute=30, day_of_week="mon-fri", timezone=timezone("America/New_York"))
    trigger_2 = CronTrigger(hour=9, minute=30, day_of_week="mon-fri", timezone=timezone("America/New_York"))
    mid_day_cron_trigger = CronTrigger(hour=11, minute=30, day_of_week="mon-fri", timezone=timezone("America/New_York"))
    trigger_3 = CronTrigger(hour=12, minute=30, day_of_week="mon-fri", timezone=timezone("America/New_York"))
    trigger_4 = CronTrigger(hour=14, minute=30, day_of_week="mon-fri", timezone=timezone("America/New_York"))
    trigger_5 = CronTrigger(hour=15, minute=30, day_of_week="mon-fri", timezone=timezone("America/New_York"))
    close_cron_trigger = CronTrigger(hour=16, minute=1, day_of_week="mon-fri", timezone=timezone("America/New_York"))

    scheduler.add_job(
        lambda: daily_update(strategy_class, model_version, test_one=False),
        trigger_1,
        misfire_grace_time=600
    )
    scheduler.add_job(
        lambda: daily_update(strategy_class, model_version, test_one=False),
        trigger_2,
        misfire_grace_time=600
    )
    scheduler.add_job(
        lambda: daily_update(strategy_class, model_version, test_one=False),
        trigger_3,
        misfire_grace_time=600
    )
    scheduler.add_job(
        lambda: daily_update(strategy_class, model_version, test_one=False),
        trigger_4,
        misfire_grace_time=600
    )
    scheduler.add_job(
        lambda: daily_update(strategy_class, model_version, test_one=False),
        trigger_5,
        misfire_grace_time=600
    )
    scheduler.add_job(
        lambda: daily_update(strategy_class, model_version, test_one=False),
        mid_day_cron_trigger,
        misfire_grace_time=600
    )
    scheduler.add_job(
        lambda: daily_update(strategy_class, model_version, test_one=False),
        close_cron_trigger,
        misfire_grace_time=600
    )
    scheduler.start()

    try:
        while True:
            time.sleep(1)
    except (KeyboardInterrupt, SystemExit):
        scheduler.shutdown()


def update_prediction_cron(strategy_class: Type[vbt.IndicatorBase], model_version: ModelVersion):
    logging.basicConfig(level=logging.INFO)
    parser = argparse.ArgumentParser()
    parser.add_argument("-o", "--test_one", action="store_true", help="Test one")
    parser.add_argument("-t", "--test_run", action="store_true", help="Include a test run before running cron")
    args = parser.parse_args()

    if args.test_run:
        logging.info("*********** TEST RUN ***********")
        daily_update(strategy_class, model_version, test_one=args.test_one)

    logging.info("*********** CRON JOB ***********")
    run_scheduler(strategy_class, model_version)
