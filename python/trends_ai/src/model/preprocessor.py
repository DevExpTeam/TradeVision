from abc import ABC, abstractmethod
from typing import Tuple, Union, TypeVar, Generic

import numpy as np
import pandas as pd
from sklearn.preprocessing import StandardScaler

from src.common import ModelConfig

T = TypeVar("T", bound=ModelConfig)


class Preprocessor(ABC, Generic[T]):
    def __init__(self, df: pd.DataFrame, config: T, scaler: Union[StandardScaler, None] = None) -> None:
        self.scaler: StandardScaler = scaler if scaler else StandardScaler()
        self.df: pd.DataFrame = df
        self.config: T = config
        self.config.validate()

    def train_test_split(self) -> Tuple[pd.DataFrame, np.ndarray, np.ndarray, pd.DataFrame, np.ndarray, np.ndarray]:
        n_train_rows: int = int(len(self.df) * (1 - self.config.TEST_FRACTION))
        train_df: pd.DataFrame = self._preprocess(self.df.iloc[:n_train_rows].copy(), skip_label=False).dropna()
        test_df: pd.DataFrame = self._preprocess(self.df.iloc[n_train_rows:].copy(), skip_label=False).dropna()
        y_test: np.ndarray = test_df[self.config.LABEL_COL].values
        y_train: np.ndarray = train_df[self.config.LABEL_COL].values
        X_train: np.ndarray = self.scaler.fit_transform(train_df[self.config.FEATURE_COLS])
        X_test: np.ndarray = self.scaler.transform(test_df[self.config.FEATURE_COLS])
        return train_df, X_train, y_train, test_df, X_test, y_test

    def full_set_no_split(self) -> Tuple[pd.DataFrame, np.ndarray, np.ndarray]:
        full_df: pd.DataFrame = self._preprocess(self.df.copy(), skip_label=False).dropna()
        X: np.ndarray = self.scaler.transform(full_df[self.config.FEATURE_COLS])
        y: np.ndarray = full_df[self.config.LABEL_COL].values
        return full_df, X, y

    def transform_X(self) -> Tuple[pd.DataFrame, np.ndarray]:
        full_df: pd.DataFrame = self._preprocess(self.df.copy(), skip_label=True).dropna()
        X: np.ndarray = self.scaler.transform(full_df[self.config.FEATURE_COLS])
        return full_df, X

    @abstractmethod
    def _preprocess(self, df: pd.DataFrame, skip_label: bool = False) -> pd.DataFrame:
        raise NotImplementedError()
