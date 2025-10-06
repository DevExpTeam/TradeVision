import logging
import time

from src.breakout.common import get_index_mapping, load_indices, run_batch
from src.breakout.objects import (
    BREAKOUTS_BY_DAY_FIREBASE_COLLECTION,
    LATEST_DATE_KEY,
    BreakOutByDayRecord,
    BreakOutRecord,
)
from src.breakout.settings import BREAKOUT_LOOKBACK
from src.utils import (
    chunkify,
    get_date_x_days_ago,
    get_symbols,
    initialize_firebase,
    is_market_holiday_or_weekend,
    write_one,
)
from typing import Optional


NUM_PROCESS_WORKERS = 8
def cron_job(date_override: Optional[str] = None):
    job_start = time.time()
    start_date = get_date_x_days_ago(BREAKOUT_LOOKBACK * 10)    
    end_date = get_date_x_days_ago(0) if date_override is None else date_override

    if is_market_holiday_or_weekend(end_date):
        logging.info("Market is closed today, skipping cron job...")
        return
    
    logging.info(f"Starting cron job for {start_date} to {end_date}...")
    indices_mapping = get_index_mapping()
    index_symbols = list(set(indices_mapping.values()))
    indices_price_mapping = load_indices(index_symbols, start_date, end_date)
    
    symbols = get_symbols()
    today_breakouts: list[BreakOutRecord] = []
    for batch in chunkify(symbols, 100):
        sub_breakouts = run_batch(
            batch, 
            indices_mapping, 
            indices_price_mapping,
            start_date, 
            end_date, 
            target_breakout_date=end_date, 
            max_process_workers=NUM_PROCESS_WORKERS,
            print_logs=True
        )
        if sub_breakouts and len(sub_breakouts) > 0:
            today_breakouts.extend(sub_breakouts)
    
    if today_breakouts and len(today_breakouts) > 0:
        db = initialize_firebase()
        logging.info(f"Found {len(today_breakouts)} breakouts for {end_date}")
        today_breakout_symbols = [breakout.symbol for breakout in today_breakouts for breakout_date in breakout.breakout_dates if breakout_date == end_date]
        by_day_record = BreakOutByDayRecord(date=end_date, symbols=list(set(today_breakout_symbols)))
        payload = (end_date, by_day_record.model_dump())
        write_one(db, BREAKOUTS_BY_DAY_FIREBASE_COLLECTION, payload)
        write_one(db, BREAKOUTS_BY_DAY_FIREBASE_COLLECTION, (LATEST_DATE_KEY, {"date": end_date}))
    else:
        logging.info(f"No breakouts found for {end_date}")
    elapsed_time = time.time() - job_start
    logging.info(
        f"Cron job completed in {elapsed_time:.2f} seconds ({elapsed_time/60:.2f} minutes)"
    )

# python -m src.breakout.cron --date 2025-01-10
if __name__ == "__main__":
    import argparse
    logging.basicConfig(level=logging.INFO)
    parser = argparse.ArgumentParser()
    parser.add_argument("--date", type=str, help="Date to run the cron job for")
    args = parser.parse_args()
    cron_job(args.date) 
