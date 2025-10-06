import json
import logging
import os
from datetime import datetime
from functools import reduce
from typing import Optional, TypedDict, cast
from urllib.parse import urlparse

import pandas as pd
import psycopg2
from dotenv import load_dotenv

from src.utils.api.polygon import POLYGON_API_KEY, POLYGON_BASE_URL
from src.utils.api.request import get_http_client
from src.utils.date import get_epoch_x_days_ago
from typing import Union

load_dotenv()


class AggregateBar(TypedDict):
    v: int  # volume
    vw: float  # volume weighted average price
    o: float  # open
    c: float  # close
    h: float  # high
    l: float  # low  # noqa: E741
    t: int  # timestamp (milliseconds)
    n: int  # number of transactions


class TickerChange(TypedDict):
    ticker: str


class Event(TypedDict):
    ticker_change: TickerChange
    type: str
    date: str


class TickerChangeResults(TypedDict):
    name: str
    composite_figi: str
    cik: str
    events: Optional[list[Event]]


class MarketHoliday(TypedDict):
    date: str
    exchange: str
    name: str
    status: str


def get_market_holidays() -> list[MarketHoliday]:
    if not POLYGON_API_KEY:
        raise ValueError("POLYGON_API_KEY is required")
    url = f"{POLYGON_BASE_URL}/v1/marketstatus/upcoming"
    http = get_http_client()
    response = http.request("GET", url, fields={"apiKey": POLYGON_API_KEY})
    return cast(list[MarketHoliday], json.loads(response.data.decode("utf-8")))


def is_market_holiday_or_weekend(date_str: str) -> bool:
    try:
        day_of_week = datetime.strptime(date_str, "%Y-%m-%d").weekday()
        if day_of_week == 5 or day_of_week == 6:
            return True
        holidays = get_market_holidays()
        return any(
            holiday["date"] == date_str
            and holiday["status"] == "closed"
            and holiday["exchange"] in ["NYSE", "NASDAQ"]
            for holiday in holidays
        )
    except Exception as e:
        logging.error(f"Error checking market holiday status: {e}")
        return False


def get_ticker_events(ticker: str) -> TickerChangeResults:
    if not POLYGON_API_KEY:
        raise ValueError("POLYGON_API_KEY is required")
    url = f"{POLYGON_BASE_URL}/vX/reference/tickers/{ticker}/events"
    http = get_http_client()
    response = http.request(
        "GET", url, fields={"apiKey": POLYGON_API_KEY, "type": "ticker_change"}
    )
    return cast(
        TickerChangeResults,
        json.loads(response.data.decode("utf-8")).get("results", {}),
    )


def get_aggs(ticker: str, from_date: str, to_date: str) -> list[AggregateBar]:
    if not POLYGON_API_KEY:
        raise ValueError("POLYGON_API_KEY is required")
    url = (
        f"{POLYGON_BASE_URL}/v2/aggs/ticker/{ticker}/range/1/day/{from_date}/{to_date}"
    )
    http = get_http_client()
    response = http.request(
        "GET",
        url,
        fields={
            "apiKey": POLYGON_API_KEY,
            "adjusted": "true",
            "sort": "asc",
            "limit": "10000",
        },
    )
    return cast(
        list[AggregateBar], json.loads(response.data.decode("utf-8")).get("results", [])
    )


def get_prices_params(
    ticker: str, start_date: str, end_date: str
) -> list[dict[str, str]]:
    try:
        if ticker.startswith("I:"):
            return [dict(ticker=ticker, from_date=start_date, to_date=end_date)]
        events_payload = get_ticker_events(ticker)
        raw_events = events_payload.get("events")

        if raw_events is None or len(raw_events) <= 1:
            return [dict(ticker=ticker, from_date=start_date, to_date=end_date)]

        events = sorted(
            [(event["date"], event["ticker_change"]["ticker"]) for event in raw_events]
        )

        if all(event_date < start_date for event_date, _ in events):
            most_recent_ticker = events[-1][1]
            return [
                dict(ticker=most_recent_ticker, from_date=start_date, to_date=end_date)
            ]

        relevant_events = [
            (date, ticker) for date, ticker in events if start_date <= date <= end_date
        ]

        if not relevant_events:
            past_events = [e for e in events if e[0] < start_date]
            if past_events:
                most_recent_ticker = past_events[-1][1]
                return [
                    dict(
                        ticker=most_recent_ticker,
                        from_date=start_date,
                        to_date=end_date,
                    )
                ]
            return [dict(ticker=ticker, from_date=start_date, to_date=end_date)]

        params = []
        # Handle first period
        first_change_date = relevant_events[0][0]
        if first_change_date > start_date:
            past_events = [e for e in events if e[0] < start_date]
            initial_ticker = past_events[-1][1] if past_events else ticker
            params.append(
                dict(
                    ticker=initial_ticker,
                    from_date=start_date,
                    to_date=first_change_date,
                )
            )

        # Handle intermediate periods
        for i in range(len(relevant_events)):
            current_date, current_ticker = relevant_events[i]
            if i < len(relevant_events) - 1:
                next_date, _ = relevant_events[i + 1]
                params.append(
                    dict(
                        ticker=current_ticker, from_date=current_date, to_date=next_date
                    )
                )
            else:
                params.append(
                    dict(
                        ticker=current_ticker, from_date=current_date, to_date=end_date
                    )
                )

        return params
    except Exception as e:
        logging.error(f"Error getting ticker events for {ticker}: {e}")
        return [dict(ticker=ticker, from_date=start_date, to_date=end_date)]


def get_prices(ticker: str, from_date: str, to_date: str) -> list[AggregateBar]:
    params = get_prices_params(ticker, from_date, to_date)
    results = []
    for param in params:
        cur_ticker, cur_from_date, cur_to_date = (
            param.get("ticker"),
            param.get("from_date"),
            param.get("to_date"),
        )
        if cur_ticker is None or cur_from_date is None or cur_to_date is None:
            raise ValueError(f"Invalid params: {param}")
        try:
            results.extend(get_aggs(cur_ticker, cur_from_date, cur_to_date))
        except Exception as e:
            logging.error(f"Error getting prices for {cur_ticker}: {e}")
    return results


def load_data(
    ticker: str, start_date: str, end_date: str, print_logs: bool = False
) -> tuple[str, pd.DataFrame]:
    prices = get_prices(ticker, start_date, end_date)
    df = pd.DataFrame(prices)
    if print_logs:
        logging.info(f"******** Retrieved {len(df)} prices for {ticker} ********")
    if df.empty:
        return ticker, df
    df["time"] = pd.to_datetime(df.t, unit="ms").dt.date
    df["symbol"] = ticker
    if "v" in df.columns:
        final_df = df[["time", "o", "h", "l", "c", "v", "symbol"]].rename(
            columns={"o": "open", "h": "high", "l": "low", "c": "close", "v": "volume"}
        )
    else:
        final_df = df[["time", "o", "h", "l", "c", "symbol"]].rename(
            columns={"o": "open", "h": "high", "l": "low", "c": "close"}
        )
    return ticker, final_df


def filter_common_dates(list_of_dfs):
    common_times = reduce(
        lambda x, y: pd.Index(x).intersection(pd.Index(y)),
        [df["time"] for df in list_of_dfs],
    )
    filtered_dfs = [
        df[df["time"].isin(common_times)].reset_index(drop=True) for df in list_of_dfs
    ]
    return filtered_dfs


def get_symbols(include_price: bool = False, limit: Optional[int] = None) -> Union[list[str], list[tuple[str, float]]]:
    database_url = os.getenv("DATABASE_URL")
    result = urlparse(database_url)
    conn = psycopg2.connect(
        database=result.path[1:],
        user=result.username,
        password=result.password,
        host=result.hostname,
        port=result.port,
    )
    try:
        with conn.cursor() as cur:
            query = """
                SELECT symbol, stock_price_current 
                FROM screener 
                WHERE last_updated_date_epoch > %s AND market_cap > 10 AND security_type = 'Stock'
                ORDER BY market_cap DESC
            """
            if limit is not None:
                query += " LIMIT %s"
                cur.execute(query, (get_epoch_x_days_ago(10), limit))
            else:
                cur.execute(query, (get_epoch_x_days_ago(10),))
            if not include_price:
                symbols = [row[0] for row in cur.fetchall()]
            else:
                symbols = [(row[0], row[1]) for row in cur.fetchall()]
            logging.info(
                f"******** Retrieved {len(symbols)} symbols from database ********"
            )
        return symbols
    finally:
        conn.close()
