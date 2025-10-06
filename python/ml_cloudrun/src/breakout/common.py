import logging
import time
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor, as_completed

import pandas as pd
from google.cloud.firestore import Client
from src.breakout.detector import BreakOutDetection
from src.breakout.objects import (
    BREAKOUTS_FIREBASE_COLLECTION,
    TICKER_INDEX_MAPPING_FIREBASE_COLLECTION,
    BreakOutRecord,
    ConfirmedBreakOut,
    IndexMappingRecord,
)
from src.utils import (
    initialize_firebase,
    load_data,
    read_one,
    write_one,
    read_all
)
from typing import cast, Optional


def process_incremental_breakout_record(
    confirmed_breakouts: list[ConfirmedBreakOut],
    symbol: str,
    db: Client,
    target_breakout_date: str,
    last_update_date: int,
) -> Optional[BreakOutRecord]:
    target_breakout = next(
        (
            breakout
            for breakout in confirmed_breakouts
            if breakout.time.strftime("%Y-%m-%d") == target_breakout_date
            and breakout.symbol == symbol
        ),
        None,
    )
    if target_breakout is None:
        return None
    existing_record = read_one(db, BREAKOUTS_FIREBASE_COLLECTION, symbol, BreakOutRecord)
    if not existing_record:
        return BreakOutRecord(
            symbol=symbol,
            breakout_dates=[target_breakout_date],
            last_breakout_date=target_breakout_date,
            last_update_date=last_update_date,
            last_breakout_price=target_breakout.high,
        )
    return BreakOutRecord(
        symbol=symbol,
        breakout_dates=sorted(list(set(existing_record.breakout_dates + [target_breakout_date]))),
        last_breakout_date=target_breakout_date,
        last_update_date=last_update_date,
        last_breakout_price=target_breakout.high,
    )


def prepare_breakout_record(
    confirmed_breakouts: list[ConfirmedBreakOut],
    symbol: str,
    db: Client,
    target_breakout_date: Optional[str] = None,
) -> Optional[BreakOutRecord]:
    if not confirmed_breakouts or len(confirmed_breakouts) == 0:
        return None
    last_update_date = int(time.time() * 1000)
    if target_breakout_date is None:
        breakout_dates = [
            breakout.time.strftime("%Y-%m-%d")
            for breakout in confirmed_breakouts
            if breakout.symbol == symbol
        ]
        last_breakout_date = breakout_dates[-1]
        return BreakOutRecord(
            symbol=symbol,
            breakout_dates=breakout_dates,
            last_breakout_date=last_breakout_date,
            last_update_date=last_update_date,
            last_breakout_price=confirmed_breakouts[-1].high,
        )
    else:
        return process_incremental_breakout_record(
            confirmed_breakouts,
            symbol,
            db,
            target_breakout_date,
            last_update_date,
        )


def process_task(
    symbol: str,
    price_df: pd.DataFrame,
    indices_mapping: dict[str, str],
    indices_price_mapping: dict[str, pd.DataFrame],
    target_breakout_date: Optional[str] = None,
) ->  Optional[BreakOutRecord]:
    logging.basicConfig(level=logging.INFO)
    try:
        index_symbol = indices_mapping.get(symbol, "I:SPX")
        reference_df = indices_price_mapping.get(index_symbol)
        if reference_df is None or reference_df.empty:
            logging.error(f"****** No reference data found for {symbol} *******")
            return None
        detector = BreakOutDetection(price_df, reference_df)
        confirmed_breakouts = detector.analyze()
        db = initialize_firebase()
        record = prepare_breakout_record(confirmed_breakouts, symbol, db, target_breakout_date)
        if record:
            logging.info(f"Found {len(confirmed_breakouts)} breakouts for {symbol}")
            payload = (symbol, record.model_dump())
            write_one(db, BREAKOUTS_FIREBASE_COLLECTION, payload)
            return record
        else:
            logging.info(f"No breakouts found for {symbol}")
    except Exception as e:
        logging.error(f"Error processing {symbol}: {e}")
    return None


def get_index_mapping() -> dict[str, str]:
    db = initialize_firebase()
    rows = read_all(db, TICKER_INDEX_MAPPING_FIREBASE_COLLECTION, IndexMappingRecord)
    return {row.ticker: row.index_symbol.replace("$", "I:") for row in rows}


def load_indices(
    index_symbols: list[str],
    start_date: str, 
    end_date: str, 
    print_logs: bool = False
) -> dict[str, pd.DataFrame]:
    with ThreadPoolExecutor(max_workers=24) as thread_executor:
        thread_futures = [
            thread_executor.submit(load_data, symbol, start_date, end_date, print_logs=print_logs)
            for symbol in index_symbols + ["I:SPX"]
        ]
        thread_results = [future.result() for future in as_completed(thread_futures)]
    return dict(thread_results)


def run_batch(
    symbols: list[str],
    indices_mapping: dict[str, str],
    indices_price_mapping: dict[str, pd.DataFrame],
    start_date: str,
    end_date: str,
    target_breakout_date: Optional[str] = None,
    max_process_workers: int = 8,
    print_logs: bool = False,
) -> list[BreakOutRecord]:
    with ThreadPoolExecutor(max_workers=32) as thread_executor:
        thread_futures = [
            thread_executor.submit(load_data, symbol, start_date, end_date, print_logs=print_logs)
            for symbol in symbols
        ]
        thread_results = [future.result() for future in as_completed(thread_futures)]

    with ProcessPoolExecutor(max_workers=max_process_workers) as process_executor:
        process_futures = [
            process_executor.submit(
                process_task, 
                symbol, 
                price_df, 
                indices_mapping, 
                indices_price_mapping, 
                target_breakout_date
            )
            for symbol, price_df in thread_results
        ]
        process_results = [future.result() for future in as_completed(process_futures)]
        return cast(list[BreakOutRecord], list(filter(lambda x: x is not None, process_results)))
