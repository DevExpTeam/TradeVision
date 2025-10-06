from dataclasses import dataclass
from datetime import datetime
from typing import List, Optional


@dataclass
class ModelMetadata:
    symbol: str
    last_ran: int
    test_accuracy: Optional[float]
    test_f1: Optional[float]
    refit_accuracy: Optional[float]
    refit_f1: Optional[float]
    model_version: Optional[str]


@dataclass
class PredictionTuple:
    d: str  # Assuming 'd' is a date string
    s: int  # Assuming 's' is the state (could be TrendState)


@dataclass
class PredictionRecord:
    symbol: str
    last_prediction: int
    last_prediction_date: str
    last_prediction_ts: int
    all_predictions: List[PredictionTuple]
    version: str
    metadata: str = "{}"

    def __post_init__(self) -> None:
        # Validate last_prediction_date format
        try:
            datetime.strptime(self.last_prediction_date, "%Y-%m-%d")
        except ValueError as exc:
            raise ValueError("Invalid date format for last_prediction_date. Expected format: YYYY-MM-DD") from exc

    def add_prediction(self, date: str, state: int) -> None:
        new_prediction = PredictionTuple(d=date, s=state)
        self.all_predictions.append(new_prediction)
        self.last_prediction = state
        self.last_prediction_date = date
        self.last_prediction_ts = int(datetime.now().timestamp())

    def get_latest_prediction(self) -> Optional[PredictionTuple]:
        return self.all_predictions[-1] if self.all_predictions else None
