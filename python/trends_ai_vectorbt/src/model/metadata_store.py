import dataclasses
import logging
from typing import Optional
from time import time

from src.common import FirestoreDatabase, ModelMetadata
from src.common.constant import ModelVersion


class MetaDataStore:
    def __init__(self, model_version: ModelVersion) -> None:
        self.model_version: str = model_version.value
        self.firestore_db: FirestoreDatabase = FirestoreDatabase()
        self.collection_name: str = f"trends_ai_metadata_{self.model_version}"

    def get(self, symbol: str) -> Optional[ModelMetadata]:
        logging.info("[%s] READING METADATA ...", symbol)
        record = self.firestore_db.read_data(self.collection_name, symbol)
        if record:
            return ModelMetadata(**record)
        return None

    def save(self, metadata: ModelMetadata) -> None:
        symbol: str = metadata.symbol
        logging.info("[%s] SAVING METADATA ...", symbol)
        metadata.last_ran = int(time())
        metadata.model_version = self.model_version
        self.firestore_db.write_data(self.collection_name, symbol, dataclasses.asdict(metadata))

    def get_all(self) -> list[ModelMetadata]:
        logging.info("GETTING ALL METADATA ...")
        all_metadata = self.firestore_db.db.collection(self.collection_name).stream()
        return [ModelMetadata(**doc.to_dict()) for doc in all_metadata]
