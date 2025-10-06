import logging
import os
from datetime import datetime
from typing import Any, Optional, cast
from urllib.parse import urlparse

import psycopg2
from dotenv import load_dotenv
from psycopg2 import extras
from psycopg2.extensions import connection

load_dotenv()

DATABASE_URL: Optional[str] = os.environ.get("DATABASE_URL")


class Postgres:
    def __init__(self, db_uri: Optional[str] = DATABASE_URL) -> None:
        if not db_uri:
            raise ValueError("Database URL is not provided")
        self.db_uri: str = db_uri
        result = urlparse(self.db_uri)
        self.username: Optional[str] = result.username
        self.password: Optional[str] = result.password
        self.database: str = result.path[1:]
        self.hostname: Optional[str] = result.hostname
        self.port: Optional[int] = result.port
        self._connection: Optional[connection] = None
        self.connect()

    def connect(self) -> None:
        self._connection = psycopg2.connect(
            database=self.database, user=self.username, password=self.password, host=self.hostname, port=self.port
        )

    def reconnect(self) -> None:
        self.close()
        self.connect()

    def execute(self, query: str) -> int:
        max_retries = 3
        for _ in range(max_retries):
            try:
                if self._connection is None:
                    raise RuntimeError("Database connection is not initialized")
                with self._connection.cursor() as cur:
                    cur.execute(query)
                    self._connection.commit()
                    return cast(int, cur.rowcount)
            except (Exception, psycopg2.DatabaseError) as error:
                logging.error("Error: %s", error)
                if self._connection:
                    self._connection.rollback()
                self.reconnect()
        raise Exception(f"Query execution failed after {max_retries} retries.")

    def batch_upsert(self, table_name: str, records: list[dict[str, Any]], upsert_columns: list[str]) -> None:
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
                if self._connection is None:
                    raise RuntimeError("Database connection is not initialized")
                with self._connection.cursor() as cur:
                    extras.execute_batch(cur, insert_query, values, page_size=50)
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

    def fetch_all(self, query: str) -> list[dict[str, Any]]:
        if self._connection is None:
            raise RuntimeError("Database connection is not initialized")
        with self._connection.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
            cur.execute(query)
            return cast(list[dict[str, Any]], cur.fetchall())

    def close(self) -> None:
        if self._connection:
            self._connection.close()
        logging.info("Postgres connection closed")

    def __enter__(self) -> "Postgres":
        return self

    def __exit__(self, exc_type: Any, exc_val: Any, exc_tb: Any) -> None:
        self.close()

    def get_symbols(self, limit: Optional[int] = None, run_after: Optional[str] = None) -> list[str]:
        query = """
            SELECT symbol, security_type
            FROM "screener"
            WHERE market_cap IS NOT NULL
            ORDER BY market_cap DESC
        """
        if limit:
            query += f" LIMIT {limit};"
        if self._connection is None:
            raise RuntimeError("Database connection is not initialized")
        with self._connection.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
            cur.execute(query)
            records_list = cur.fetchall()
            logging.info("Total number of symbols: %s", len(records_list))
            symbol_list = [record["symbol"] for record in records_list]
            if run_after:
                run_after_index = symbol_list.index(run_after)
                symbol_list = symbol_list[run_after_index:]
            return symbol_list
