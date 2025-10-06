import logging
import os
import time
from typing import Optional, List, Dict, Any

import pandas as pd
import yfinance as yf
from dotenv import load_dotenv
from polygon import RESTClient

from src.common.utils import get_nyc_date_string

load_dotenv()

RAW_DATA_COLUMNS: List[str] = ["datetime", "open", "high", "low", "close", "volume"]

POLYGON_API_KEY: Optional[str] = os.environ.get("POLYGON_API_KEY")


class Fetcher:
    def __init__(self, symbol: str, is_inference: bool, inference_lookback: Optional[int] = None) -> None:
        if is_inference and inference_lookback is None:
            raise ValueError("Inference lookback is required for inference mode")
        self.is_inference = is_inference
        self.symbol: str = symbol
        self.start: str = "2004-01-01" if not is_inference else get_nyc_date_string(days_ago=inference_lookback)
        self.end: str = get_nyc_date_string(days_ago=-1)

    @staticmethod
    def _get_yfinance_data(symbol: str, start: str, end: str) -> pd.DataFrame:
        target_df: pd.DataFrame = yf.download(symbol.replace(".", "-"), start=start, end=end).reset_index()
        target_df["Date"] = target_df["Date"].dt.strftime("%Y-%m-%d")
        target_df = target_df.rename(
            columns={
                "Date": "datetime",
                "Open": "open",
                "High": "high",
                "Low": "low",
                "Adj Close": "close",
                "Volume": "volume",
            }
        )
        return target_df[RAW_DATA_COLUMNS]

    @staticmethod
    def _get_polygon_data(symbol: str, start: str, end: str) -> pd.DataFrame:
        client: RESTClient = RESTClient(POLYGON_API_KEY)
        aggs: List[Dict[str, Any]] = []
        for agg in client.list_aggs(symbol, 1, "day", start, end):
            aggs.append(
                {
                    "datetime": str(pd.to_datetime(agg.timestamp, unit="ms").date()),
                    "open": agg.open,
                    "high": agg.high,
                    "low": agg.low,
                    "close": agg.close,
                    "volume": agg.volume,
                }
            )
        df: pd.DataFrame = pd.DataFrame(aggs)
        if df.empty:
            raise ValueError("No data returned for training")
        return df

    def get_data(self) -> pd.DataFrame:
        max_retries: int = 3
        target_df: Optional[pd.DataFrame] = None

        for attempt in range(max_retries):
            try:
                if self.is_inference:
                    target_df = self._get_polygon_data(self.symbol, self.start, self.end)
                else:
                    target_df = self._get_yfinance_data(self.symbol, self.start, self.end)
                break
            except Exception as e:
                logging.error("[%s]: ATTEMPT %s - DATA EXCEPTION: %s", self.symbol, attempt + 1, e)
                if attempt < max_retries - 1:
                    time.sleep(5)

        if target_df is None or target_df.empty:
            raise ValueError(f"[{self.symbol}] No data pulled for training after {max_retries} attempts")

        logging.info("[%s] Data pulled successfully. Length: %s", self.symbol, len(target_df))
        return target_df
