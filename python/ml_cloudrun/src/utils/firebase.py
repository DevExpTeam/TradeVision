import os
from dotenv import load_dotenv
from threading import Lock
from typing import TypeVar, Optional, cast
import json

import firebase_admin
from firebase_admin import credentials, firestore
from google.cloud.firestore import Client

T = TypeVar('T')

load_dotenv()

def initialize_firebase() -> Client:
    if not firebase_admin._apps:
        firebase_service_account = os.getenv('FIREBASE_SERVICE_ACCOUNT')
        
        if firebase_service_account:
            # Local development with explicit credentials
            cred = credentials.Certificate(
                json.loads(firebase_service_account)
            )
        else:
            # Running on Cloud Run, use default credentials
            cred = credentials.ApplicationDefault()
            
        firebase_admin.initialize_app(cred)
    return firestore.client()

  
def write_one(db: Client, collection: str, record: tuple[str, dict]) -> bool:
    doc_id, data = record
    ref = db.collection(collection).document(doc_id)
    ref.set(data)
    return True
  

def read_one(db: Client, collection: str, doc_id: str, model_type: type[T]) -> Optional[T]:
    ref = db.collection(collection).document(doc_id)
    data = ref.get().to_dict()
    return model_type(**data) if data else None

  
def read_all(db: Client, collection: str, model_type: type[T]) -> list[T]:
    ref = db.collection(collection)
    docs = ref.get()
    return [model_type(**cast(dict, doc.to_dict())) for doc in docs]

  
def delete_all(db: Client, collection: str):
    batch_size = 500
    ref = db.collection(collection)
    docs = ref.limit(batch_size).get()
    deleted = 0
    
    while docs:
        batch = db.batch()
        for doc in docs:
            batch.delete(doc.reference)
            deleted += 1
        batch.commit()
        docs = ref.limit(batch_size).get()
    
    return deleted

  
BATCH_SIZE = 450  # Keep below Firestore's 500 limit for safety
class BatchManager:
    def __init__(self, db: Client):
        self.db = db
        self.batch = db.batch()
        self.write_count = 0
        self.lock = Lock()
    
    def add(self, collection: str, record: tuple[str, dict]) -> bool:
        doc_id, data = record
        with self.lock:
            ref = self.db.collection(collection).document(doc_id)
            self.batch.set(ref, data)
            self.write_count += 1
            
            if self.write_count >= BATCH_SIZE:
                self.commit()
                return True
        return False
    
    def add_many(self, collection: str, records: list[tuple[str, dict]]):
        for record in records:
            self.add(collection, record)
    
    def commit(self):
        """Commit the current batch if it contains any writes"""
        if self.write_count > 0:
            self.batch.commit()
            self.batch = self.db.batch()
            self.write_count = 0

    
