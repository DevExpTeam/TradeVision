from typing import List, Union

import numpy as np
import pandas as pd
from sklearn.preprocessing import StandardScaler

from src.model import Preprocessor
from src.version.v3.config import ConfigV3

import pandas_ta  # pylint: disable=C0411,W0611


class PreprocessorV3(Preprocessor[ConfigV3]):
    def __init__(self, df: pd.DataFrame, config: ConfigV3, scaler: Union[StandardScaler, None] = None) -> None:
        super().__init__(df, config=config, scaler=scaler)

    def _ema_crossover(self, df: pd.DataFrame) -> None:
        columns: List[str] = ["high", "open", "low", "close"]
        mean_price: pd.Series = df[columns].mean(axis=1)
        ema_short: pd.Series = mean_price.ewm(span=5, adjust=False).mean()
        ema_long: pd.Series = mean_price.ewm(span=23, adjust=False).mean()
        df[self.config.EMA_CROSSOVER_COL] = ema_short / ema_long

    def _macdh(self, df: pd.DataFrame) -> None:
        df[self.config.MACDH_COL] = df.ta.macd(close="close", fast=12, slow=26, signal=9)["MACDh_12_26_9"]

    def _ma_features(self, df: pd.DataFrame) -> None:
        df[self.config.RETURN_COL] = df.close.pct_change()
        df[self.config.LOG_MA_7_COL] = np.log(df.close / df.close.rolling(7).mean().shift(1))
        df[self.config.LOG_MA_14_COL] = np.log(df.close / df.close.rolling(14).mean().shift(1))
        df[self.config.LOG_MA_28_COL] = np.log(df.close / df.close.rolling(28).mean().shift(1))

    def _make_label_in_df(self, df: pd.DataFrame, n: int) -> pd.DataFrame:
        labels: List[int] = []
        for i in range(n, len(df) - n):
            past_present_df: pd.DataFrame = df.iloc[i - n : i]
            future_df: pd.DataFrame = df.iloc[i + 1 : i + 1 + n]
            mean_in_past_present: float = past_present_df.close.mean()
            mean_in_future: float = future_df.close.mean()
            high_or_low: int = 1 if mean_in_future > mean_in_past_present else 0
            labels.append(high_or_low)
        final_df: pd.DataFrame = df.iloc[n : len(df) - n].copy()
        final_df[self.config.LABEL_COL] = labels
        return final_df

    def _preprocess(self, df: pd.DataFrame, skip_label: bool = False) -> pd.DataFrame:
        self._ema_crossover(df)
        self._macdh(df)
        self._ma_features(df)
        if skip_label:
            return df.dropna()
        final_df: pd.DataFrame = self._make_label_in_df(df, n=self.config.LABEL_WINDOW)
        return final_df.dropna()
