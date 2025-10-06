import logging
import time
from typing import Optional, Type, cast, TypeVar, Generic

import numpy as np
import pandas as pd
from sklearn.metrics import accuracy_score, f1_score
from sklearn.preprocessing import StandardScaler
from xgboost import XGBClassifier

from src.common import ModelMetadata, ModelConfig
from src.model import ModelStore, MetaDataStore, Preprocessor

T = TypeVar("T", bound=ModelConfig)


class XgboostClassifier(Generic[T]):
    def __init__(
        self,
        symbol: str,
        config: T,
        preprocessor_class: Type[Preprocessor],
        model: Optional[XGBClassifier] = None,
        scaler: Optional[StandardScaler] = None,
    ) -> None:
        self.symbol: str = symbol
        self.config = config
        self.config.validate()

        self.preprocessor_class: Type[Preprocessor] = preprocessor_class
        self.preprocessor: Optional[Preprocessor] = None
        self.model_store: ModelStore = ModelStore(symbol=symbol, config=self.config)
        self.metadata_store: MetaDataStore = MetaDataStore(symbol=symbol, config=self.config)
        self.model: Optional[XGBClassifier] = model
        self.scaler: Optional[StandardScaler] = scaler

        self.test_accuracy: Optional[float] = None
        self.test_f1: Optional[float] = None

    def data(self, df: pd.DataFrame) -> None:
        self.preprocessor = self.preprocessor_class(df, config=self.config, scaler=self.scaler)

    @staticmethod
    def _new_model() -> XGBClassifier:
        return XGBClassifier(
            n_estimators=100, max_depth=4, learning_rate=0.1, objective="binary:logistic", random_state=42
        )

    @staticmethod
    def _predict(model: XGBClassifier, X: np.ndarray) -> np.ndarray:
        return cast(np.ndarray, model.predict(X))

    @staticmethod
    def _predict_proba(model: XGBClassifier, X: np.ndarray) -> np.ndarray:
        return cast(np.ndarray, model.predict_proba(X))

    @staticmethod
    def _fit(model: XGBClassifier, X: np.ndarray, y: np.ndarray) -> None:
        model.fit(X, y)

    def evaluate(self, save: bool) -> pd.DataFrame:
        if not self.preprocessor:
            raise ValueError("Data not set. Run data() method first.")
        logging.info("[%s] FITTING TRAIN DATA & PREPARING TEST DATA ...", self.symbol)
        new_model = self._new_model()
        _, X_train, y_train, test_df, X_test, y_test = self.preprocessor.train_test_split()
        self._fit(new_model, X_train, y_train)
        y_pred = self._predict(new_model, X_test)
        y_pred_prob = self._predict_proba(new_model, X_test)[:, 1]
        test_df[self.config.PREDICTED_COL] = y_pred
        test_df[self.config.PREDICTED_PROB_COL] = y_pred_prob.round(2)
        self.test_accuracy = accuracy_score(y_test, y_pred)
        self.test_f1 = f1_score(y_test, y_pred, average="weighted")
        logging.info("[%s] TEST F1: %.2f TEST ACCURACY: %.2f", self.symbol, self.test_f1, self.test_accuracy)
        if save:
            self.model_store.save_test_data(test_df)
        self.model = new_model
        return test_df

    def fit(self, save: bool) -> XGBClassifier:
        if not self.preprocessor:
            raise ValueError("Data not set. Run data() method first.")
        logging.info("[%s] RE-FITTING MODEL ...", self.symbol)
        new_model = self._new_model()
        _, X, y = self.preprocessor.full_set_no_split()
        self._fit(new_model, X, y)
        y_pred = self._predict(new_model, X)
        refit_accuracy = accuracy_score(y, y_pred)
        refit_f1 = f1_score(y, y_pred, average="weighted")
        logging.info("[%s] REFIT F1: %.2f REFIT ACCURACY: %.2f", self.symbol, refit_f1, refit_accuracy)
        if save:
            metadata = ModelMetadata(
                symbol=self.symbol,
                test_accuracy=self.test_accuracy,
                test_f1=self.test_f1,
                refit_accuracy=refit_accuracy,
                refit_f1=refit_f1,
                last_ran=int(time.time()),
                model_version=self.config.MODEL_VERSION,
            )
            self.metadata_store.save(metadata)
            self.model_store.save(scaler=self.preprocessor.scaler, model=new_model)
        self.model = new_model
        return new_model

    def predict(self) -> pd.DataFrame:
        if not self.model:
            raise ValueError("Model not set. Run evaluate() or fit() method first.")
        if not self.preprocessor:
            raise ValueError("Data not set. Run data() method first.")
        logging.info("[%s] PREDICTING ...", self.symbol)
        full_df, X = self.preprocessor.transform_X()
        y_pred = self._predict(self.model, X)
        y_pred_prob = self._predict_proba(self.model, X)[:, 1]
        full_df[self.config.PREDICTED_COL] = [1 if i == 1 else -1 for i in y_pred]
        full_df[self.config.PREDICTED_PROB_COL] = y_pred_prob.round(2)
        return full_df

    @staticmethod
    def load(symbol: str, config: ModelConfig, preprocessor_class: Type[Preprocessor]) -> "XgboostClassifier":
        logging.info("[%s] LOADING MODEL ...", symbol)
        model_store = ModelStore(symbol=symbol, config=config)
        scaler, model = model_store.load()
        return XgboostClassifier(
            symbol=symbol, config=config, preprocessor_class=preprocessor_class, model=model, scaler=scaler
        )


# if __name__ == "__main__":
#     logging.basicConfig(level=logging.INFO)
#     os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'    # Suppress gRPC logging
#     os.environ['GRPC_VERBOSITY'] = 'ERROR'
#     os.environ['GRPC_ENABLE_FORK_SUPPORT'] = '1'
#     logging.getLogger('tensorflow').setLevel(logging.ERROR)
#
#     logging.info("****** TRAINING *******")
#     data = Fetcher(symbol="SPY", is_inference=False).get_data()
#     model = XgboostClassifier(symbol="SPY")
#     model.data(data)
#     model.evaluate(save=True)
#     model.fit(save=True)
