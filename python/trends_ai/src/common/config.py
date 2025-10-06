from abc import ABC
from typing import Optional, Dict, List


class ModelConfig(ABC):
    BUCKET_NAME = "trendsai"
    PUBLIC_BUCKET_NAME = "optionswatch-web"
    GOOGLE_CLOUD_PROJECT = "optionswatch-379202"

    MODEL_VERSION: str = ""
    FEATURE_COLS: List[str] = []

    TEST_FRACTION: float = 0.2
    INFERENCE_LOOKBACK: int = 200
    LABEL_COL: str = "label"
    LABEL_WINDOW: int = 30
    PREDICTED_COL: str = "predicted"
    PREDICTED_PROB_COL: str = "predicted_prob"
    DATETIME_COL: str = "datetime"

    MIN_DATA_POINTS_REQUIRED: int = 750

    @classmethod
    def validate(cls) -> None:
        required_env_vars: Dict[str, Optional[str]] = {
            "BUCKET_NAME": cls.BUCKET_NAME,
            "PUBLIC_BUCKET_NAME": cls.PUBLIC_BUCKET_NAME,
            "GOOGLE_CLOUD_PROJECT": cls.GOOGLE_CLOUD_PROJECT,
        }

        missing_vars: List[str] = [var for var, value in required_env_vars.items() if value is None]

        if missing_vars:
            raise ValueError(f"Missing required environment variables: {', '.join(missing_vars)}")

        if cls.MODEL_VERSION is None or cls.FEATURE_COLS is None:
            raise ValueError("MODEL_VERSION and FEATURE_COLS must be set in ModelConfig")
