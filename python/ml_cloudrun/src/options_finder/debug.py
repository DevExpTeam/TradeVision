import logging
from typing import cast

from src.utils.api.options import get_options_data
from src.utils.api.stock import get_symbols
from src.utils.date import get_date_x_days_ago
from src.utils.firebase import BatchManager, initialize_firebase

# python -m src.options_finder.debug
logging.basicConfig(level=logging.INFO)

OPTIONS_FIREBASE_COLLECTION = 'options_finder'
symbol_price_list = cast(list[tuple[str, float]], get_symbols(include_price=True, limit=500))
logging.info(f"Found {len(symbol_price_list)} symbols")

current_date = get_date_x_days_ago(0)
month_from_now = get_date_x_days_ago(-40)
db = initialize_firebase()
batch = BatchManager(db)

symbol = "SPY"
price = 591.64

payload = get_options_data(
  ticker=symbol,
  lower_strike_price=price,
  upper_strike_price=price*1.2,
  exp_date_lower=current_date,
  exp_date_upper=month_from_now,
  contract_type='call',
  limit=250
)
batch.add_many(collection=OPTIONS_FIREBASE_COLLECTION, records=payload)
batch.commit()
