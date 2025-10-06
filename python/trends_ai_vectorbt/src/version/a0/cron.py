from src.common.constant import ModelVersion
from src.model.cron import update_prediction_cron
from src.version.a0.strategy import TradingStrategyA0

# python -m src.version.a0.cron --test_run
# python -m src.version.a0.cron --test_run --test_one
if __name__ == "__main__":
    update_prediction_cron(TradingStrategyA0, ModelVersion.A0)
