from src.common import ModelConfig


class ConfigV3_1(ModelConfig):
    MODEL_VERSION = "v3_1"
    EMA_CROSSOVER_COL = "ema_crossover"
    MACDH_COL = "macdh"
    LOG_MA_7_COL = "log_ma_7"
    LOG_MA_14_COL = "log_ma_14"
    LOG_MA_28_COL = "log_ma_28"
    RETURN_COL = "returns"
    FEATURE_COLS = [RETURN_COL, LOG_MA_7_COL, LOG_MA_14_COL, LOG_MA_28_COL, EMA_CROSSOVER_COL, MACDH_COL]
