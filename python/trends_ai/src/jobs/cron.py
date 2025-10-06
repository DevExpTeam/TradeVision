import argparse
import logging
import time
from typing import Type

from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger
from pytz import timezone

from src.common import S_AND_P_SYMBOLS, ModelConfig
from src.jobs.trainer import _update_one
from src.model import PredictionStore, Preprocessor, XgboostClassifier


def daily_update(
    config_class: Type[ModelConfig],
    preprocessor_class: Type[Preprocessor],
    model_class: Type[XgboostClassifier] = XgboostClassifier,
) -> None:
    config = config_class()
    prediction_store = PredictionStore(config=config)
    start_time = time.time()
    logging.info("UPDATING PREDICTIONS FOR %s SYMBOLS ...", len(S_AND_P_SYMBOLS))
    for symbol in S_AND_P_SYMBOLS:
        try:
            _update_one(
                symbol=symbol,
                prediction_store=prediction_store,
                config_class=config_class,
                preprocessor_class=preprocessor_class,
                model_class=model_class,
            )
        except Exception as e:
            logging.error("[%s] ERROR: %s", symbol, e)
    end_time = time.time()
    logging.info("TOOK %s s", int(end_time - start_time))


def run_scheduler(
    config_class: Type[ModelConfig],
    preprocessor_class: Type[Preprocessor],
    model_class: Type[XgboostClassifier] = XgboostClassifier,
):
    scheduler = BackgroundScheduler()
    mid_day_cron_trigger = CronTrigger(hour=11, minute=30, day_of_week="mon-fri", timezone=timezone("America/New_York"))
    close_cron_trigger = CronTrigger(hour=16, minute=1, day_of_week="mon-fri", timezone=timezone("America/New_York"))

    scheduler.add_job(lambda: daily_update(config_class, preprocessor_class, model_class), mid_day_cron_trigger)
    scheduler.add_job(lambda: daily_update(config_class, preprocessor_class, model_class), close_cron_trigger)
    scheduler.start()

    try:
        while True:
            time.sleep(1)
    except (KeyboardInterrupt, SystemExit):
        scheduler.shutdown()


def main(
    config_class: Type[ModelConfig],
    preprocessor_class: Type[Preprocessor],
    model_class: Type[XgboostClassifier] = XgboostClassifier,
):
    logging.basicConfig(level=logging.INFO)
    parser = argparse.ArgumentParser()
    parser.add_argument("-t", "--test_run", action="store_true", help="Include a test run before running cron")
    args = parser.parse_args()

    if args.test_run:
        logging.info("*********** TEST RUN ***********")
        daily_update(config_class=config_class, preprocessor_class=preprocessor_class, model_class=model_class)

    logging.info("*********** CRON JOB ***********")
    run_scheduler(config_class=config_class, preprocessor_class=preprocessor_class, model_class=model_class)
