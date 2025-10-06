import logging
import time
from typing import Optional

from src.breakout.common import get_index_mapping, load_indices, run_batch
from src.breakout.objects import (
    BREAKOUTS_FIREBASE_COLLECTION,
    BREAKOUTS_BY_DAY_FIREBASE_COLLECTION,
    LATEST_DATE_KEY,
    BreakOutRecord,
    BreakOutByDayRecord,
)
from src.utils import (
    chunkify,
    get_date_x_days_ago,
    get_symbols,
    delete_all,
    initialize_firebase,
    read_all,
    BatchManager,
)

NUM_PROCESS_WORKERS = 16

def backfill_breakouts(date: Optional[str] = None):
    job_start = time.time()
    logging.info("Starting backfill process...")
    db = initialize_firebase()
    delete_all(db, BREAKOUTS_FIREBASE_COLLECTION)
  
    start_date = get_date_x_days_ago(365 * 20)
    end_date = get_date_x_days_ago(0) if date is None else date
    
    indices_mapping = get_index_mapping()
    index_symbols = list(set(indices_mapping.values()))
    indices_price_mapping = load_indices(index_symbols, start_date, end_date)

    symbols = get_symbols()
    for batch in chunkify(symbols, 100):
        run_batch(
            batch, 
            indices_mapping, 
            indices_price_mapping,
            start_date, 
            end_date, 
            max_process_workers=NUM_PROCESS_WORKERS
        )

    elapsed_time = time.time() - job_start
    logging.info(
        f"Backfill completed in {elapsed_time:.2f} seconds ({elapsed_time/60:.2f} minutes)"
    )


def backfill_breakouts_by_day():
    db = initialize_firebase()
    logging.info("Deleting all existing by day records...")
    delete_all(db, BREAKOUTS_BY_DAY_FIREBASE_COLLECTION)
    logging.info("Reading all existing records...")
    records = read_all(db, BREAKOUTS_FIREBASE_COLLECTION, BreakOutRecord)
    logging.info("Processing records...")
    by_day: dict[str, list[str]] = {}
    latest_date = get_date_x_days_ago(365)
    for record in records:
        for date in record.breakout_dates:
            if date < get_date_x_days_ago(365):
                continue
            if date not in by_day:
                by_day[date] = []
            by_day[date].append(record.symbol)
            latest_date = max(latest_date, date)
    batch = BatchManager(db)
    for date, symbols in by_day.items():
        record = BreakOutByDayRecord(date=date, symbols=symbols)
        payload = (date, record.model_dump())
        batch.add(BREAKOUTS_BY_DAY_FIREBASE_COLLECTION, payload)
    logging.info("Committing batch...")
    batch.add(BREAKOUTS_BY_DAY_FIREBASE_COLLECTION, (LATEST_DATE_KEY, {"date": latest_date}))
    batch.commit()
    logging.info("Batch committed successfully")


# python -m src.breakout.backfill --date 2025-01-08
# python -m src.breakout.backfill --by_day
if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument("--by_day", action="store_true")
    parser.add_argument("--date", type=str, default=None)
    args = parser.parse_args()  
    logging.basicConfig(level=logging.INFO)
    if args.by_day:
        backfill_breakouts_by_day()
    else:
        backfill_breakouts(args.date)
