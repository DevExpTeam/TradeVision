import pandas as pd
import yfinance as yf
from functools import reduce
from datetime import date

def load_data(symbol):
    try:
        df = yf.download(symbol, period="max", progress=False).reset_index()
    except Exception as e:
        print(f"Error downloading data for {symbol}: {e}")
        return pd.DataFrame()
    if df.empty:
        return pd.DataFrame()
    df["Date"] = df["Date"].dt.date
    df = df.reset_index().rename(columns=dict(Date="time", Open="open", High="high", Low="low", Close="close", Volume="volume"))[
        ["time", "open", "high", "low", "close", "volume"]
    ]
    df.columns = ['time', 'open', 'high', 'low', 'close', 'volume']  
    if symbol in df.iloc[0].values:
            df = df.drop(0)
    numeric_columns = ['open', 'high', 'low', 'close', 'volume']
    df[numeric_columns] = df[numeric_columns].astype(float)
    df['volume'] = df['volume'].astype(int)
    df = df.reset_index(drop=True)
    ############################################################
    # df = df[df['time'] >= date(2020, 1, 1)]
    ############################################################
    return df

def filter_common_dates(list_of_dfs):
    common_times = reduce(
        lambda x, y: pd.Index(x).intersection(pd.Index(y)), 
        [df['time'] for df in list_of_dfs]
    )    
    filtered_dfs = [df[df['time'].isin(common_times)].reset_index(drop=True) for df in list_of_dfs]
    return filtered_dfs
