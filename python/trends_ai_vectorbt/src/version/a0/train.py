import logging
import time

import numpy as np
import vectorbtpro as vbt

from src.common.constant import GridSearchParam, ModelVersion
from src.model.backtest import post_train
from src.model.indicator.train import indicator_train
from src.version.a0.strategy import TradingStrategyA0

gridsearch_dict: GridSearchParam = dict(
    # SMI
    smi_k_len=vbt.Param(np.arange(5, 15, 5)),
    smi_d_len=vbt.Param(np.arange(3, 9, 3)),
    smi_thres=vbt.Param(np.arange(30, 50, 15)),
    # TM
    tm_base_len=vbt.Param(np.arange(5, 15, 5)),
    tm_fast_len=vbt.Param(np.arange(10, 20, 10)),
    tm_med_len=vbt.Param(np.arange(25, 55, 10)),
    tm_slow_len=vbt.Param(np.arange(40, 80, 20)),
    # ST
    st_period=vbt.Param(np.arange(15, 25, 10)),
    st_multiplier=vbt.Param(np.arange(2, 3.5, 0.5)),
    # GLOBAL
    tm_weight=vbt.Param(np.array([0.3, 0.5])),
    st_weight=vbt.Param(np.array([0.3, 0.5])),
    # OLS
    ols_period=vbt.Param(np.array([0, 20, 50])),
)

# python -m src.version.a0.train --run_train --limit 2500 --run_after INDA
# python -m src.version.a0.train --run_post_train
MODEL_VERSION = ModelVersion.A0
STRATEGY_CLASS = TradingStrategyA0
if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser()
    parser.add_argument("--limit", type=int, default=2500)
    parser.add_argument("--run_train", action="store_true", default=False)
    parser.add_argument("--run_post_train", action="store_true", default=False)
    parser.add_argument("--run_after", type=str)
    args = parser.parse_args()
    start_time = time.time()
    if args.run_train:
        indicator_train(STRATEGY_CLASS, gridsearch_dict, MODEL_VERSION, limit=args.limit, run_after=args.run_after)
    if args.run_post_train:
        post_train(STRATEGY_CLASS, MODEL_VERSION)
    end_time = time.time()
    logging.info("TOOK %s s", int(end_time - start_time))
