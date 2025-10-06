import dataclasses
import json
import logging
import time
from typing import Any, Optional, Tuple
from dataclasses import asdict

import pandas as pd

from src.common import Postgres, PredictionRecord, PredictionTuple, ModelMetadata
from src.common.constant import ModelVersion


class ScreenerStore:
    def __init__(self, postgres: Postgres = Postgres()) -> None:
        self.postgres = postgres
        self.table_name: str = "screener"

    def update_all(self, combined_signal_map: dict[str, Tuple[pd.Series, ModelMetadata]]):
        records = []
        for symbol, (combined_signal, combined_summary) in combined_signal_map.items():
            dates = combined_signal.index.map(lambda x: str(x.date()))
            ####
            trends_ai_returns = combined_summary.backtest_trends_ai_returns
            buy_and_hold_returns = combined_summary.backtest_buy_and_hold_returns
            trends_ai_perf_filter = trends_ai_returns is not None and buy_and_hold_returns is not None and trends_ai_returns > buy_and_hold_returns
            predictions = combined_signal.values
            records.append({
                "symbol": symbol,
                "trendai_last_updated": int(time.time()),
                "trendai_last_prediction": int(predictions[-1]),
                "trendai_last_prediction_date": dates[-1],
                "trendai_perf_filter": trends_ai_perf_filter,
                "trendai_returns": trends_ai_returns,
                "trendai_buy_and_hold_returns": buy_and_hold_returns,
            })
            
        self.postgres.batch_upsert(
            table_name=self.table_name,
            records=records,
            upsert_columns=["symbol"]
        )


class PredictionStore:
    def __init__(self, model_version: ModelVersion, postgres: Postgres = Postgres()) -> None:
        self.model_version: str = model_version.value
        self.postgres = postgres
        self.table_name: str = "trends_ai"

    def overwrite_one(self, symbol: str, combined_signal: pd.Series, metadata: Optional[dict] = None) -> None:
        if metadata is None:
            metadata = {}
        logging.info("[%s] OVERWRITING PREDICTION RECORD ...", symbol)
        prediction_record = self._to_prediction_record(
            symbol=symbol, combined_signal=combined_signal, metadata=metadata
        )
        self._save([prediction_record])

    def update_one(self, symbol: str, combined_signal: pd.Series, combined_summary: ModelMetadata, save: bool):
        logging.debug("[%s] UPDATING PREDICTION RECORD", symbol)
        prediction_record = self._to_prediction_record(
            symbol=symbol, combined_signal=combined_signal, metadata=asdict(combined_summary)
        )
        current_seq = prediction_record.all_predictions
        existing_record = self.get(symbol=prediction_record.symbol)
        existing_record.last_prediction = current_seq[-1].s
        existing_record.last_prediction_date = current_seq[-1].d
        existing_record.last_prediction_ts = int(time.time())
        existing_record.all_predictions = self._merge_seqs(
            existing_seq=existing_record.all_predictions, current_seq=current_seq
        )
        existing_record.metadata = json.dumps(asdict(combined_summary))
        if save:
            self._save([existing_record])
        return existing_record

    def _get_all(self):
        logging.info("GETTING ALL PREDICTION RECORDS")
        records = self.postgres.fetch_all(f"SELECT * FROM {self.table_name} WHERE version = '{self.model_version}'")
        prediction_record_map = {}
        for record in records:
            all_predictions = json.loads(record["all_predictions"])
            all_predictions = [PredictionTuple(**i) for i in all_predictions]
            symbol = record["symbol"]
            prediction_record = PredictionRecord(
                symbol=symbol,
                last_prediction=record["last_prediction"],
                last_prediction_date=record["last_prediction_date"],
                last_prediction_ts=record["last_prediction_ts"],
                all_predictions=all_predictions,
                version=record["version"],
            )
            prediction_record_map[symbol] = prediction_record
        return prediction_record_map

    def update_all(self, combined_signal_map: dict[str, Tuple[pd.Series, ModelMetadata]]):
        existing_prediction_records = self._get_all()
        new_records = []
        for symbol, (combined_signal, combined_summary) in combined_signal_map.items():
            if symbol in existing_prediction_records:
                new_record = self.update_one(
                    symbol=symbol, combined_signal=combined_signal, combined_summary=combined_summary, save=False
                )
                new_records.append(new_record)
        self._save(new_records)

    def get(self, symbol: str) -> PredictionRecord:
        logging.debug("[%s] GETTING PREDICTION RECORD", symbol)
        record = self.postgres.fetch_all(
            f"SELECT * FROM {self.table_name} WHERE symbol = '{symbol}' AND version = '{self.model_version}'"
        )[0]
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

    def _save(self, prediction_records: list[PredictionRecord]) -> None:
        processed_records = []
        for prediction_record in prediction_records:
            all_predictions = json.dumps([dataclasses.asdict(i) for i in prediction_record.all_predictions])
            record: dict[str, Any] = dataclasses.asdict(prediction_record)
            record["all_predictions"] = all_predictions
            processed_records.append(record)
        # OVERWRITE EXISTING
        self.postgres.batch_upsert(
            table_name=self.table_name, records=processed_records, upsert_columns=["symbol", "version"]
        )

    def _to_prediction_record(self, symbol: str, combined_signal: pd.Series, metadata: dict) -> PredictionRecord:
        dates = combined_signal.index.map(lambda x: str(x.date()))
        predictions = combined_signal.values
        all_predictions = [PredictionTuple(d=date, s=int(predicted)) for date, predicted in zip(dates, predictions)]
        last_prediction = all_predictions[-1].s
        last_prediction_date = all_predictions[-1].d
        last_prediction_ts = int(pd.Timestamp(last_prediction_date).timestamp())
        prediction_record = PredictionRecord(
            symbol=symbol,
            last_prediction=last_prediction,
            last_prediction_date=last_prediction_date,
            last_prediction_ts=last_prediction_ts,
            all_predictions=all_predictions,
            version=self.model_version,
            metadata=json.dumps(metadata),
        )
        return prediction_record

    @staticmethod
    def _merge_seqs(existing_seq: list[PredictionTuple], current_seq: list[PredictionTuple]) -> list[PredictionTuple]:
        last_existing_date = existing_seq[-1].d
        for current_record in current_seq:
            current_date = current_record.d
            if current_date == last_existing_date:
                existing_seq[-1] = current_record
            elif current_date > last_existing_date:
                existing_seq.append(current_record)
        return existing_seq
