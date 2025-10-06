from utils.breakout import BreakOutDetection
import pandas as pd

# python app/main.py
if __name__ == "__main__":
    df = pd.read_csv("symbols.csv")

    results = []
    for i, symbol in enumerate(df["symbol"]):
        if i % 50 == 0:
            print(f"Processing {i} of {len(df)}:", symbol)
        bd = BreakOutDetection(symbol)
        breakouts_df = bd.analyze()
        results.append(breakouts_df)

    pd.concat(results).to_csv("breakouts.csv", index=False)
    
