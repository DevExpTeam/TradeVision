import logging
import os
import time
from typing import Optional, List

import vectorbtpro as vbt
from dotenv import load_dotenv

from src.common.data import get_ohlc

load_dotenv()

RAW_DATA_COLUMNS: List[str] = ["datetime", "open", "high", "low", "close", "volume"]

POLYGON_API_KEY: Optional[str] = os.environ.get("POLYGON_API_KEY")


class PolygonCustomData(vbt.Data):
    @classmethod
    def fetch_symbol(cls, symbol, **kwargs):
        return get_ohlc(symbol, **kwargs)


class Fetcher:
    def __init__(self, symbol: str, use_polygon_data: bool = True) -> None:
        self.symbol = symbol
        self.start = "2022-01-01"
        self.end = "now"
        self.use_polygon_data = use_polygon_data

    @staticmethod
    def _get_yfinance_data(symbol: str, start: str, end: str) -> vbt.Data:
        def map_yfinance_symbol(symbol: str) -> str:
            map_dict = {"SPX": "^SPX", "VIX": "^VIX", "VXN": "^VXN"}
            return map_dict.get(symbol, symbol).replace(".", "-")

        mapped_symbol = map_yfinance_symbol(symbol)
        return vbt.YFData.pull(mapped_symbol, start=start, end=end, timeframe="day")

    @staticmethod
    def _get_polygon_data(symbol: str, start: str):
        return PolygonCustomData.pull(symbol, from_date=start)

    def get_data(self) -> vbt.Data:
        max_retries: int = 3
        target_df: Optional[vbt.Data] = None

        for attempt in range(max_retries):
            try:
                if self.use_polygon_data:
                    target_df = self._get_polygon_data(self.symbol, self.start)
                else:
                    target_df = self._get_yfinance_data(self.symbol, self.start, self.end)
            except Exception as e:
                logging.error("[%s]: ATTEMPT %s - DATA EXCEPTION: %s", self.symbol, attempt + 1, e)
                if attempt < max_retries - 1:
                    time.sleep(5)
        if target_df is None:
            raise ValueError(f"[{self.symbol}] No data pulled for training after {max_retries} attempts")
        n_rows = target_df.shape[0]
        logging.info("[%s] Data pulled successfully. Length: %s", self.symbol, n_rows)
        return target_df
