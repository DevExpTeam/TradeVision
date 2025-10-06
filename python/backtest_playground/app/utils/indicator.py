import pandas as pd
from .reader import load_data

def calculate_sma(df, period, exclude_current=False):
    close_data = df['close'].shift(1) if exclude_current else df['close']
    return pd.DataFrame({
        'time': df['time'],
        f'MA {period}': close_data.rolling(window=period).mean()
    }).dropna()

def calculate_mrsi(price_df, period):
    reference_df = load_data("SPY")
    merged_df = pd.merge(
        price_df[['time', 'close']], 
        reference_df[['time', 'close']], 
        on='time', 
        suffixes=('', '_ref')
    )
    # RP = (Price / Reference_Price) * 100
    merged_df['rp'] = (merged_df['close'] / merged_df['close_ref']) * 100
    
    # Moving average of RP
    merged_df['ma_rp'] = merged_df['rp'].rolling(window=period).mean()
    
    # Modified RP = 100 * (RP / MA_RP - 1)
    merged_df['mrp'] = 100 * (merged_df['rp'] / merged_df['ma_rp'] - 1)
    
    # Scale MRP by dividing by 10
    return pd.DataFrame({
        'time': merged_df['time'],
        'MRSI': merged_df['mrp']
    }).dropna()
    
def calculate_slope(indicator_df, period=1):
    indicator_column = [col for col in indicator_df.columns if col != 'time'][0]
    # This calculates (current - value from period steps ago) / period
    values = (indicator_df[indicator_column] - indicator_df[indicator_column].shift(period)) / period
    return pd.DataFrame({
        'time': indicator_df['time'],
        f'{indicator_column} Slope': values
    }).dropna()
    
def volume_ratio(df, period=5):
    return pd.DataFrame({
        'time': df['time'],
        'Volume Ratio': df['volume'] / df['volume'].rolling(window=period).mean().shift(1)
    }).dropna()

def get_range_over_period(df, period=5):
    high_low = df['high'] - df['low']
    high_close = abs(df['high'] - df['close'].shift(1))
    low_close = abs(df['low'] - df['close'].shift(1))    
    tr = pd.concat([high_low, high_close, low_close], axis=1).max(axis=1)    
    return pd.DataFrame({
        'time': df['time'],
        'Range': tr.rolling(window=period).mean()
    }).dropna()
