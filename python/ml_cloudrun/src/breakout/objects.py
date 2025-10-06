from datetime import datetime
from pydantic import BaseModel


BREAKOUTS_FIREBASE_COLLECTION = 'breakouts'
BREAKOUTS_BY_DAY_FIREBASE_COLLECTION = 'breakouts_by_day'
TICKER_INDEX_MAPPING_FIREBASE_COLLECTION = 'ticker_index_mapping'
LATEST_DATE_KEY = 'LATEST_DATE'


class IndexMappingRecord(BaseModel):
  ticker: str
  index_symbol: str


class BreakOutRecord(BaseModel):
  symbol: str 
  breakout_dates: list[str]
  last_breakout_date: str
  last_breakout_price: float
  last_update_date: int
  

class BreakOutByDayRecord(BaseModel):
  date: str
  symbols: list[str]

  
class ConfirmedBreakOut(BaseModel):
  symbol: str
  time: datetime
  high: float
  low: float
  open: float
  close: float
  volume: float
  cur_max_range: float
  range_to_exceed: float
  mrsi: float
  mrsi_slope: float
  volume_ratio: float
  ma_50: float
  ma_150: float
  ma_50_slope: float
  resistance: float
