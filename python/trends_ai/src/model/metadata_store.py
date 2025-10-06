import dataclasses
import logging
from typing import Optional

from src.common import FirestoreDatabase, ModelMetadata, ModelConfig


class MetaDataStore:
    def __init__(
        self,
        symbol: str,
        config: ModelConfig,
        model_version: Optional[str] = None,
    ) -> None:
        self.symbol: str = symbol
        self.model_version: str = model_version if model_version else config.MODEL_VERSION
        self.firestore_db: FirestoreDatabase = FirestoreDatabase()
        self.collection_name: str = "trends_ai_metadata"

    def get(self, symbol: str) -> Optional[ModelMetadata]:
        logging.info("[%s] READING METADATA ...", symbol)
        record = self.firestore_db.read_data(self.collection_name, symbol)
        if record:
            return ModelMetadata(**record)
        return None

    def save(self, metadata: ModelMetadata) -> None:
        logging.info("[%s] SAVING METADATA ...", self.symbol)
        symbol: str = metadata.symbol
        metadata.model_version = self.model_version
        self.firestore_db.write_data(self.collection_name, symbol, dataclasses.asdict(metadata))
