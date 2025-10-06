from enum import Enum
import vectorbtpro as vbt


class MarketRegime(Enum):
    BUY = 2
    BUY_MINUS = 1
    NEUTRAL = 0
    EXIT_MINUS = -1
    EXIT = -2


class ModelVersion(Enum):
    A0 = "a0"


GridSearchParam = dict[str, vbt.Param]

INFERENCE_LOOKBACK = 300
