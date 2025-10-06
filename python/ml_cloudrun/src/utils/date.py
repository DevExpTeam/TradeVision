from datetime import datetime, timedelta
from zoneinfo import ZoneInfo


def get_epoch_x_days_ago(x: int) -> int:
    return int((datetime.now() - timedelta(days=x)).timestamp() * 1000)

def get_date_x_days_ago(x: int) -> str:
    return (datetime.now(tz=ZoneInfo("America/New_York")) - timedelta(days=x)).strftime('%Y-%m-%d')
