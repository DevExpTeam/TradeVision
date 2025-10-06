from datetime import datetime, timedelta
from typing import List, Any, Type, TypeVar, Optional
from enum import Enum
from pytz import timezone

T = TypeVar("T")
E = TypeVar("E", bound=Enum)


def get_enum_member_from_value(enum_class: Type[E], value: Any) -> E:
    for member in enum_class:
        if member.value == value:
            return member
    raise ValueError(f"{value} is not a valid value for {enum_class}")


def get_nyc_date_string(days_ago: Optional[int] = 0) -> str:
    nyc_tz = timezone("America/New_York")
    now = datetime.now(nyc_tz)
    if days_ago is None:
        days_ago = 0
    target_date = now - timedelta(days=days_ago)
    return target_date.strftime("%Y-%m-%d")


def chunk_list(lst: List[T], chunk_size: int) -> List[List[T]]:
    return [lst[i : i + chunk_size] for i in range(0, len(lst), chunk_size)]
