import logging
import os
from datetime import datetime
from typing import List, Dict, Any, Optional, cast
from urllib.parse import urlparse

import psycopg2
from dotenv import load_dotenv
from psycopg2 import extras
from psycopg2.extensions import connection, cursor

load_dotenv()

DATABASE_URL: Optional[str] = os.environ.get("DATABASE_URL")


class Postgres:
    def __init__(self, db_uri: Optional[str] = DATABASE_URL) -> None:
        if not db_uri:
            raise ValueError("Database URL is not provided")
        self.db_uri: str = db_uri
        # logging.info("DATABASE_URL: %s", self.db_uri)
        result = urlparse(self.db_uri)
        self.username: Optional[str] = result.username
        self.password: Optional[str] = result.password
        self.database: str = result.path[1:]
        self.hostname: Optional[str] = result.hostname
        self.port: Optional[int] = result.port
        self._connection: Optional[connection] = None
        self._cursor: Optional[cursor] = None
        self.connect()

    def connect(self) -> None:
        self._connection = psycopg2.connect(
            database=self.database, user=self.username, password=self.password, host=self.hostname, port=self.port
        )
        self._cursor = self._connection.cursor(cursor_factory=psycopg2.extras.RealDictCursor)

    def row_count(self) -> int:
        if self._cursor is None:
            raise RuntimeError("Cursor is not initialized")
        return cast(int, self._cursor.rowcount)

    def reconnect(self) -> None:
        self.close()
        self.connect()

    def fetch_all(self):
        if self._cursor is None:
            raise RuntimeError("Cursor is not initialized")
        return self._cursor.fetchall()

    def execute(self, query: str) -> int:
        max_retries = 3
        for _ in range(max_retries):
            try:
                if self._cursor is None or self._connection is None:
                    raise RuntimeError("Database connection is not initialized")
                self._cursor.execute(query)
                self._connection.commit()
                return self.row_count()
            except (Exception, psycopg2.DatabaseError) as error:
                logging.error("Error: %s", error)
                if self._connection:
                    self._connection.rollback()
                self.reconnect()
        raise Exception(f"Query execution failed after {max_retries} retries.")

    def batch_upsert(self, table_name: str, records: List[Dict[str, Any]], upsert_columns: List[str]) -> None:
        if not records:
            logging.warning("No records to upsert")
            return

        columns = list(records[0].keys()) + ['"updatedAt"']
        epoch_now = int(datetime.now().timestamp())
        values = [tuple(list(rec.values()) + [epoch_now]) for rec in records]

        value_template = ",".join(["%s"] * len(columns))
        insert_query = f"""
        INSERT INTO {table_name}({', '.join(columns)})
        VALUES({value_template})
        ON CONFLICT ({', '.join(upsert_columns)})
        DO UPDATE SET {', '.join([f'{col} = EXCLUDED.{col}' for col in columns])}
        """

        max_retries = 2
        current_error = None
        for _ in range(max_retries):
            try:
                if self._cursor is None or self._connection is None:
                    raise RuntimeError("Database connection is not initialized")
                extras.execute_batch(self._cursor, insert_query, values, page_size=50)
                self._connection.commit()
                logging.info("Batch upserted %s records into %s", len(values), table_name)
                return
            except (Exception, psycopg2.DatabaseError) as error:
                logging.debug("Error: %s", error)
                current_error = error
                if self._connection:
                    self._connection.rollback()
                self.reconnect()
        raise Exception(f"Batch upsert failed after {max_retries} retries. [Error: {current_error}]")

    def close(self) -> None:
        if self._cursor:
            self._cursor.close()
        if self._connection:
            self._connection.close()
        logging.info("Postgres connection closed")

    def __enter__(self) -> "Postgres":
        return self

    def __exit__(self, exc_type: Any, exc_val: Any, exc_tb: Any) -> None:
        self.close()
