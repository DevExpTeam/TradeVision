from src.breakout.detector import BreakOutDetection
from src.utils import load_data
from src.breakout.common import get_index_mapping, load_indices 
import pandas as pd

# python -m src.breakout.debug
# start_date = "2020-12-08"
start_date = "2023-01-08"
end_date = "2025-01-10"
symbol = "AAPL"
_, price_df = load_data(symbol, start_date, end_date)
indices_mapping = get_index_mapping()
index_symbols = list(set(indices_mapping.values()))
indices_price_mapping = load_indices(index_symbols, start_date, end_date)
index_symbol = indices_mapping.get(symbol, "I:SPX")
reference_df = indices_price_mapping.get(index_symbol, pd.DataFrame())
print(f"Fetched reference data {index_symbol}. Length: {len(reference_df)}")
bd = BreakOutDetection(price_df, reference_df)
confirmed_breakouts = bd.analyze()
print(confirmed_breakouts)

# db = initialize_firebase()
# record = prepare_breakout_record(confirmed_breakouts, symbol, db, "2024-01-08")
# if record:
#     payload = (symbol, record.model_dump())
#     write_one(db, BREAKOUTS_FIREBASE_COLLECTION, payload)
