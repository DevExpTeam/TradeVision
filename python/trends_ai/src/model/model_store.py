import json
import logging
import os
import pickle as pkl
import tempfile
from typing import Dict, Any, Tuple, Optional, cast

import pandas as pd
import xgboost as xgb
from dotenv import load_dotenv
from google.cloud import storage
from google.cloud.storage import Bucket, Blob
from sklearn.preprocessing import StandardScaler

from src.common import ModelConfig

load_dotenv()

GOOGLE_APPLICATION_CREDENTIALS_JSON: Optional[str] = os.environ.get("GOOGLE_APPLICATION_CREDENTIALS_JSON")


class ModelStore:
    def __init__(self, symbol: str, config: ModelConfig) -> None:
        config.validate()
        load_dotenv()
        credentials_dict: Dict[str, Any] = json.loads(cast(str, GOOGLE_APPLICATION_CREDENTIALS_JSON))
        storage_client: storage.Client = storage.Client.from_service_account_info(
            credentials_dict, project=config.GOOGLE_CLOUD_PROJECT
        )

        self.public_bucket_name = config.PUBLIC_BUCKET_NAME
        self.model_bucket: Bucket = storage_client.bucket(config.BUCKET_NAME)
        self.public_bucket: Bucket = storage_client.bucket(config.PUBLIC_BUCKET_NAME)
        self.symbol: str = symbol
        self.model_path: str = f"model/{config.MODEL_VERSION}/{self.symbol}/{self.symbol}.ubj"
        self.scaler_path: str = f"model/{config.MODEL_VERSION}/{self.symbol}/{self.symbol}.pkl"
        self.test_results_path: str = f"test_results/{config.MODEL_VERSION}/{self.symbol}.csv"

    @staticmethod
    def get_file_url(bucket_name: str, file_path: str) -> str:
        return f"https://storage.googleapis.com/{bucket_name}/{file_path}"

    def save_test_data(self, test_df: pd.DataFrame) -> None:
        logging.info("[%s] SAVING TEST DATA ...", self.symbol)
        with tempfile.TemporaryDirectory() as tmp_dir_name:
            tmp_file_path: str = os.path.join(tmp_dir_name, "test_results.csv")
            test_df.to_csv(tmp_file_path, index=False)
            blob: Blob = self.public_bucket.blob(self.test_results_path)
            blob.upload_from_filename(tmp_file_path, content_type="text/csv")

    def get_test_data(self) -> pd.DataFrame:
        logging.info("[%s] GETTING TEST DATA ...", self.symbol)
        url: str = self.get_file_url(bucket_name=self.public_bucket_name, file_path=self.test_results_path)
        return pd.read_csv(url)

    def save(self, scaler: Any, model: xgb.XGBClassifier) -> None:
        logging.info("[%s] SAVING MODEL & SCALER ...", self.symbol)
        self._save_scaler(scaler)
        self._save_xgboost(model)

    def _save_xgboost(self, model: xgb.XGBClassifier) -> None:
        with tempfile.TemporaryDirectory() as tmp_dir_name:
            tmp_file_path: str = os.path.join(tmp_dir_name, "model.ubj")
            model.save_model(tmp_file_path)
            blob: Blob = self.model_bucket.blob(self.model_path)
            blob.upload_from_filename(tmp_file_path, content_type="application/octet-stream")

    def _save_scaler(self, scaler: StandardScaler) -> None:
        with tempfile.TemporaryDirectory() as tmp_dir_name:
            tmp_file_path: str = os.path.join(tmp_dir_name, "scaler.pkl")
            with open(tmp_file_path, "wb") as f:
                pkl.dump(scaler, f)
            blob: Blob = self.model_bucket.blob(self.scaler_path)
            blob.upload_from_filename(tmp_file_path, content_type="application/octet-stream")

    def load(self) -> Tuple[StandardScaler, xgb.XGBClassifier]:
        scaler: Any = self._load_scaler()
        model: xgb.XGBClassifier = self._load_xgboost()
        return scaler, model

    def _load_xgboost(self) -> xgb.XGBClassifier:
        with tempfile.TemporaryDirectory() as tmp_dir_name:
            tmp_file_path: str = os.path.join(tmp_dir_name, "model.ubj")
            blob: Blob = self.model_bucket.blob(self.model_path)
            if not blob.exists():
                raise FileNotFoundError(f"The model path {self.model_path} does not exist in the bucket.")
            blob.download_to_filename(tmp_file_path)
            model: xgb.XGBClassifier = xgb.XGBClassifier()
            model.load_model(tmp_file_path)
        return model

    def _load_scaler(self) -> Any:
        with tempfile.TemporaryDirectory() as tmp_dir_name:
            tmp_file_path: str = os.path.join(tmp_dir_name, "scaler.pkl")
            blob: Blob = self.model_bucket.blob(self.scaler_path)
            if not blob.exists():
                raise FileNotFoundError(f"The model path {self.scaler_path} does not exist in the bucket.")
            blob.download_to_filename(tmp_file_path)
            with open(tmp_file_path, "rb") as f:
                scaler: Any = pkl.load(f)
        return scaler
