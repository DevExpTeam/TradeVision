import json
import logging
import os
from typing import Any, Optional

import firebase_admin
from dotenv import load_dotenv
from firebase_admin import credentials, firestore

load_dotenv()

GOOGLE_APPLICATION_CREDENTIALS_JSON: Optional[str] = os.environ.get("GOOGLE_APPLICATION_CREDENTIALS_JSON")


class FirestoreDatabase:
    def __init__(self) -> None:
        load_dotenv()
        google_application_credentials_json = GOOGLE_APPLICATION_CREDENTIALS_JSON
        if not google_application_credentials_json:
            raise ValueError("GOOGLE_APPLICATION_CREDENTIALS_JSON environment variable is not set.")
        service_account_info: dict[str, Any] = json.loads(google_application_credentials_json)
        cred = credentials.Certificate(service_account_info)
        # check if firebase app is already initialized
        if not firebase_admin._apps:
            firebase_admin.initialize_app(cred)
        self.db = firestore.client()

    def write_data(self, collection: str, document: str, data: dict[str, Any]) -> None:
        doc_ref = self.db.collection(collection).document(document)
        doc_ref.set(data)

    def read_data(self, collection: str, document: str) -> Optional[dict[str, Any]]:
        doc_ref = self.db.collection(collection).document(document)
        doc = doc_ref.get()
        if doc.exists:
            data: dict[str, Any] = doc.to_dict()
            return data
        logging.error("No document found at %s/%s", collection, document)
        return None

    def read_all(self, collection: str) -> list[dict[str, Any]]:
        all_docs = self.db.collection(collection).stream()
        return [doc.to_dict() for doc in all_docs]

    def batch_write(self, collection: str, data: dict[str, dict[str, Any]]) -> None:
        batch = self.db.batch()
        for document, doc_data in data.items():
            doc_ref = self.db.collection(collection).document(document)
            batch.set(doc_ref, doc_data)
        batch.commit()
