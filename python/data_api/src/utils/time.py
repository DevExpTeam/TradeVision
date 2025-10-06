import time
from datetime import datetime
from typing import List

import pytz


def get_today_date_nyc():
    time_now = datetime.now(tz=pytz.timezone("America/New_York"))
    return time_now.strftime("%Y-%m-%d")


def get_end_of_trading_day_epoch(date_str: str):
    selected_time = datetime.strptime(date_str, "%Y-%m-%d")
    selected_time = pytz.timezone("America/New_York").localize(selected_time)
    selected_time = selected_time.replace(hour=16, minute=0, second=0, microsecond=0)
    return int(selected_time.timestamp())


def get_nyc_date_from_epoch(epoch: float):
    return datetime.fromtimestamp(epoch, tz=pytz.timezone("America/New_York")).strftime("%Y-%m-%d")


def get_dte(expiration_date: str) -> float:
    selected_epoch = get_end_of_trading_day_epoch(expiration_date)
    today_epoch = int(time.time())
    return (selected_epoch - today_epoch) / (60 * 60 * 24)


def get_yte(expiration_date: str) -> float:
    return get_dte(expiration_date) / 365


def get_is_trading_day():
    time_now = datetime.now(tz=pytz.timezone("America/New_York"))
    day_of_week = time_now.weekday()
    return day_of_week in range(1, 5)


def format_date_str(date_str: str, format: str = "%y%m%d") -> str:
    datetime_obj = datetime.strptime(date_str, "%Y-%m-%d")
    return datetime_obj.strftime(format)


def get_epoch_within_trading_hours():
    time_now = datetime.now(tz=pytz.timezone("America/New_York"))
    is_trading_hour = time_now.hour in range(9, 16)
    return get_is_trading_day() and is_trading_hour


def get_is_after_trading_hours():
    time_now = datetime.now(tz=pytz.timezone("America/New_York"))
    return (time_now.hour == 15 and time_now.minute > 55) or time_now.hour >= 16


def filter_dates(dates: List[str]):
    today_nyc = get_today_date_nyc()
    is_after_trading = get_is_after_trading_hours()
    return [
        date
        for date in dates
        if date > today_nyc or (date == today_nyc and not is_after_trading)
    ]
