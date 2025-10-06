import dataclasses
import json
import logging
import time
from typing import List, Dict, Any

import pandas as pd

from src.common import Postgres, PredictionRecord, PredictionTuple, ModelConfig


class PredictionStore:
    def __init__(self, config: ModelConfig) -> None:
        self.postgres = Postgres()
        self.config = config
        self.table_name: str = "trends_ai"

    def overwrite(self, symbol: str, test_df: pd.DataFrame) -> None:
        logging.info("[%s] OVERWRITING PREDICTION RECORD ...", symbol)
        prediction_record = self._to_prediction_record(symbol=symbol, df=test_df)
        self._save(prediction_record)

    def update(self, symbol: str, test_df: pd.DataFrame) -> None:
        logging.info("[%s] UPDATING PREDICTION RECORD", symbol)
        prediction_record = self._to_prediction_record(symbol=symbol, df=test_df)
        current_seq = prediction_record.all_predictions
        existing_record = self.get(symbol=prediction_record.symbol)
        existing_record.last_prediction = current_seq[-1].s
        existing_record.last_prediction_date = current_seq[-1].d
        existing_record.last_prediction_ts = int(time.time())
        existing_record.all_predictions = self._merge_seqs(
            existing_seq=existing_record.all_predictions, current_seq=current_seq
        )
        self._save(existing_record)

    def get(self, symbol: str) -> PredictionRecord:
        logging.info("[%s] GETTING PREDICTION RECORD", symbol)
        self.postgres.execute(
            f"SELECT * FROM {self.table_name} WHERE symbol = '{symbol}' AND version = '{self.config.MODEL_VERSION}'"
        )
        record = self.postgres.fetch_all()[0]
        all_predictions = json.loads(record["all_predictions"])
        all_predictions = [PredictionTuple(**i) for i in all_predictions]
        prediction_record = PredictionRecord(
            symbol=record["symbol"],
            last_prediction=record["last_prediction"],
            last_prediction_date=record["last_prediction_date"],
            last_prediction_ts=record["last_prediction_ts"],
            all_predictions=all_predictions,
            version=record["version"],
        )
        return prediction_record

    def _save(self, prediction_record: PredictionRecord) -> None:
        all_predictions = json.dumps([dataclasses.asdict(i) for i in prediction_record.all_predictions])
        record: Dict[str, Any] = dataclasses.asdict(prediction_record)
        record["all_predictions"] = all_predictions
        # OVERWRITE EXISTING
        self.postgres.batch_upsert(table_name=self.table_name, records=[record], upsert_columns=["symbol", "version"])

    def _to_prediction_record(self, symbol: str, df: pd.DataFrame) -> PredictionRecord:
        all_predictions = [
            PredictionTuple(d=row[self.config.DATETIME_COL], s=int(row[self.config.PREDICTED_COL]))
            for _, row in df.iterrows()
        ]
        last_prediction = all_predictions[-1].s
        last_prediction_date = all_predictions[-1].d
        last_prediction_ts = int(pd.Timestamp(last_prediction_date).timestamp())
        prediction_record = PredictionRecord(
            symbol=symbol,
            last_prediction=last_prediction,
            last_prediction_date=last_prediction_date,
            last_prediction_ts=last_prediction_ts,
            all_predictions=all_predictions,
            version=self.config.MODEL_VERSION,
        )
        return prediction_record

    @staticmethod
    def _merge_seqs(existing_seq: List[PredictionTuple], current_seq: List[PredictionTuple]) -> List[PredictionTuple]:
        last_existing_date = existing_seq[-1].d
        for current_record in current_seq:
            current_date = current_record.d
            if current_date == last_existing_date:
                existing_seq[-1] = current_record
            elif current_date > last_existing_date:
                existing_seq.append(current_record)
        return existing_seq
