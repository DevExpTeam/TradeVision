from polygon import RESTClient
import pandas as pd
from datetime import datetime, timedelta
from pytz import timezone
from typing import Optional
import os


POLYGON_API_KEY: Optional[str] = os.environ.get("POLYGON_API_KEY")

client = RESTClient(POLYGON_API_KEY)


def ticker_name_change_date(ticker):
    events_payload = client.get_ticker_events(ticker, "ticker_change")
    try:
        events = events_payload.events
    except:
        return None
    if len(events) <= 1:
        return None
    results = []
    for i in range(len(events) - 1):
        later_event = events[i]
        previous_event = events[i + 1]
        later_ticker = later_event.get("ticker_change", {}).get("ticker", None)
        previous_ticker = previous_event.get("ticker_change", {}).get("ticker", None)
        name_change_date = later_event.get("date")
        from_ticker, to_ticker = (previous_ticker, later_ticker)
        results.append(dict(from_ticker=from_ticker, to_ticker=to_ticker, name_change_date=name_change_date))
    return results


def get_polygon_ohlc_params(ticker, from_date):
    nyc_tz = timezone("America/New_York")
    to_date = str(datetime.now(nyc_tz).date())

    events = ticker_name_change_date(ticker)
    if not events:
        return [dict(ticker=ticker, from_date=from_date, to_date=to_date)]
    results = []
    event = events[0]
    from_ticker = event.get("from_ticker")
    to_ticker = event.get("to_ticker")
    change_date = event.get("name_change_date")
    change_date_minus = str((datetime.strptime(change_date, "%Y-%m-%d") - timedelta(days=1)).date())
    if from_date < change_date:
        results.append(dict(ticker=to_ticker, from_date=change_date, to_date=to_date))
        results.append(dict(ticker=from_ticker, from_date=from_date, to_date=change_date_minus))
    else:
        results.append(dict(ticker=ticker, from_date=from_date, to_date=to_date))
    return results


def _get_ohlc(ticker, from_date, to_date):
    return client.get_aggs(
        ticker=ticker,
        multiplier=1,
        timespan="day",
        from_=from_date,
        to=to_date,
        adjusted=True,
        limit=5000,  # Adjust the limit if needed
    )


def get_ohlc(ticker, from_date):
    params = get_polygon_ohlc_params(ticker, from_date)
    results = []
    for param in params:
        payload = _get_ohlc(ticker=param.get("ticker"), from_date=param.get("from_date"), to_date=param.get("to_date"))
        results.extend(payload)
    df = pd.DataFrame(results)
    df["Date"] = pd.to_datetime(df["timestamp"], unit="ms")
    df["Date"] = df["Date"].dt.date
    df = df.rename(columns={"open": "Open", "high": "High", "low": "Low", "close": "Close", "volume": "Volume"})[
        ["Date", "Open", "High", "Low", "Close", "Volume"]
    ]
    df["Symbol"] = ticker
    df.set_index("Date", inplace=True)
    return df
