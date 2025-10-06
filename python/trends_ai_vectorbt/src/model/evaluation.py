import pandas as pd

from src.common.constant import ModelVersion
from src.model.metadata_store import MetaDataStore

# python -m src.model.evaluation --model_version A0
if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser()
    parser.add_argument("--model_version", type=str)
    args = parser.parse_args()
    model_version = ModelVersion[args.model_version]
    metadata_store = MetaDataStore(model_version)
    df = pd.DataFrame(metadata_store.get_all())
    df["backtest_returns_diff"] = df.backtest_trends_ai_returns - df.backtest_buy_and_hold_returns
    df["recent_returns_diff"] = df.recent_trends_ai_returns - df.recent_buy_and_hold_returns
    print(f"SHAPE: {df.shape[0]}")
    print("******* backtest_returns_diff *******")
    print(df.backtest_returns_diff.mean())
    print(df.backtest_returns_diff.quantile([0.25, 0.5, 0.75]))
    print("******* recent_returns_diff *******")
    print(df.recent_returns_diff.mean())
    print(df.recent_returns_diff.quantile([0.25, 0.5, 0.75]))
