from src.utils.firebase import BatchManager, initialize_firebase
from src.utils import (
  get_date_x_days_ago, 
  is_market_holiday_or_weekend,
  chunkify,
  get_options_data,
  get_symbols
)
from typing import cast
import logging
from concurrent.futures import ThreadPoolExecutor, as_completed
import time


OPTIONS_FIREBASE_COLLECTION = 'options_finder'

def cron_job():
  job_start = time.time()
  current_date = get_date_x_days_ago(0)
  month_from_now = get_date_x_days_ago(-40)

  if is_market_holiday_or_weekend(current_date):
    logging.info("Market is closed today, skipping cron job...")
    return

  symbol_price_list = cast(list[tuple[str, float]], get_symbols(include_price=True, limit=500))
  logging.info(f"Found {len(symbol_price_list)} symbols")

  db = initialize_firebase()
  batch = BatchManager(db)

  for sub_symbol_price_list in chunkify(symbol_price_list, 24):
    with ThreadPoolExecutor(max_workers=24) as thread_executor:
      thread_futures = [
          thread_executor.submit(
            get_options_data, 
            current_symbol, 
            current_price,
            current_price*1.2,
            current_date,
            month_from_now,
            'call',
            250
          )
          for current_symbol, current_price in sub_symbol_price_list
          if current_symbol != 'SPY'
      ]
      thread_results = [future.result() for future in as_completed(thread_futures)]
      for result in thread_results:
        batch.add_many(collection=OPTIONS_FIREBASE_COLLECTION, records=result)
    batch.commit()
    elapsed_time = time.time() - job_start
    logging.info(
        f"Cron job completed in {elapsed_time:.2f} seconds ({elapsed_time/60:.2f} minutes)"
    )


# python -m src.options_finder.main
if __name__ == "__main__":
  logging.basicConfig(level=logging.INFO)
  cron_job()
