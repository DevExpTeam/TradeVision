import argparse
import logging
import multiprocessing as mp
import os
import time
from typing import Type

from src.common import ModelConfig, Fetcher, S_AND_P_SYMBOLS
from src.model import ModelStore, XgboostClassifier, Preprocessor, PredictionStore


def _train_one(
    symbol: str,
    config_class: Type[ModelConfig],
    preprocessor_class: Type[Preprocessor],
    model_class: Type[XgboostClassifier] = XgboostClassifier,
) -> None:
    logging.basicConfig(level=logging.INFO)
    logging.info("***** TRAINING: %s...", symbol)
    config = config_class()
    data = Fetcher(symbol=symbol, is_inference=False, inference_lookback=config.INFERENCE_LOOKBACK).get_data()
    if len(data) < config.MIN_DATA_POINTS_REQUIRED:
        logging.info(
            "[%s] NOT ENOUGH DATA POINTS. %d < %d SKIPPING...", symbol, len(data), config.MIN_DATA_POINTS_REQUIRED
        )
        return
    model = model_class(symbol=symbol, config=config, preprocessor_class=preprocessor_class)
    model.data(data)
    model.evaluate(save=True)
    model.fit(save=True)


def _update_one(
    symbol: str,
    prediction_store: PredictionStore,
    config_class: Type[ModelConfig],
    preprocessor_class: Type[Preprocessor],
    model_class: Type[XgboostClassifier] = XgboostClassifier,
) -> None:
    logging.info("***** PREDICTION UPDATE: %s...", symbol)
    config = config_class()
    try:
        model = model_class.load(symbol=symbol, config=config, preprocessor_class=preprocessor_class)
        data = Fetcher(symbol=symbol, is_inference=True, inference_lookback=config.INFERENCE_LOOKBACK).get_data()
        model.data(data)
        prediction_df = model.predict()
        prediction_store.update(symbol, prediction_df)
    except Exception as e:
        logging.error("[%s] PREDICTION UPDATE ERROR: %s", symbol, str(e))


def _populate_history_one(
    symbol: str,
    prediction_store: PredictionStore,
    config_class: Type[ModelConfig],
) -> None:
    logging.info("***** POPULATE HISTORY: %s...", symbol)
    try:
        config = config_class()
        df = ModelStore(symbol, config).get_test_data()
        prediction_store.overwrite(symbol, df)
    except Exception as e:
        logging.error("[%s] POPULATE HISTORY ERROR: %s", symbol, str(e))


def _post_train_one(
    symbol: str,
    config_class: Type[ModelConfig],
    preprocessor_class: Type[Preprocessor],
    model_class: Type[XgboostClassifier] = XgboostClassifier,
):
    logging.basicConfig(level=logging.INFO)
    prediction_store: PredictionStore = PredictionStore(config=config_class())
    _populate_history_one(symbol=symbol, prediction_store=prediction_store, config_class=config_class)
    _update_one(
        symbol=symbol,
        prediction_store=prediction_store,
        config_class=config_class,
        preprocessor_class=preprocessor_class,
        model_class=model_class,
    )


def post_train_all(config_class: Type[ModelConfig], preprocessor_class: Type[Preprocessor], is_test: bool) -> None:
    logging.basicConfig(level=logging.INFO)
    start_time = time.time()
    symbols = ["AAPL"] if is_test else S_AND_P_SYMBOLS
    logging.info("POST TRAINING %d symbols...", len(symbols))

    # Prepare arguments for each process
    args = [(symbol, config_class, preprocessor_class, XgboostClassifier) for symbol in symbols]

    # Run training in parallel
    with mp.Pool(mp.cpu_count()) as pool:
        pool.starmap(_post_train_one, args)

    end_time = time.time()
    logging.info("TOOK %ds", int(end_time - start_time))


def train_all(config_class: Type[ModelConfig], preprocessor_class: Type[Preprocessor], is_test: bool) -> None:
    os.environ["TF_CPP_MIN_LOG_LEVEL"] = "3"  # Suppress gRPC logging
    os.environ["GRPC_VERBOSITY"] = "ERROR"
    os.environ["GRPC_ENABLE_FORK_SUPPORT"] = "1"
    logging.basicConfig(level=logging.INFO)

    start_time = time.time()
    symbols = ["AAPL"] if is_test else S_AND_P_SYMBOLS
    logging.info("Training %d symbols...", len(symbols))

    # Prepare arguments for each process
    args = [(symbol, config_class, preprocessor_class, XgboostClassifier) for symbol in symbols]

    with mp.Pool(processes=int(mp.cpu_count() * 0.8)) as pool:
        pool.starmap(_train_one, args)

    end_time = time.time()
    logging.info("TOOK %ds", int(end_time - start_time))


def main(config_class: Type[ModelConfig], preprocessor_class: Type[Preprocessor]):
    logging.basicConfig(level=logging.INFO)
    parser = argparse.ArgumentParser()
    parser.add_argument("-t", "--is_test", action="store_true")
    parser.add_argument("-p", "--post_train", action="store_true")
    args = parser.parse_args()

    is_test = args.is_test
    post_train = args.post_train

    train_all(config_class=config_class, preprocessor_class=preprocessor_class, is_test=is_test)

    if post_train:
        post_train_all(config_class=config_class, preprocessor_class=preprocessor_class, is_test=is_test)
