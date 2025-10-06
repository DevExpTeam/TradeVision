from src.utils.intrinio.client import UnusualActivity, UnusualActivityType, UnusualActivitySentiment
from src.worker import do_work
import asyncio

sample_activity = UnusualActivity(
    contract="SPX___240315P05100000",
    activity_type=UnusualActivityType.SWEEP,
    sentiment=UnusualActivitySentiment.BULLISH,
    total_value=600300.00,
    total_size=138,
    average_price=43.50,
    ask_price_at_execution=45.20,
    bid_price_at_execution=44.60,
    underlying_price_at_execution=0.00,
    timestamp=1709653255.862109,
)


def main():
    return asyncio.run(do_work(sample_activity))


if __name__ == "__main__":
    print(main())
