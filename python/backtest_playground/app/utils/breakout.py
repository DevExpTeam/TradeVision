from datetime import timedelta
from utils import (calculate_mrsi, calculate_slope, calculate_sma,
                   filter_common_dates, find_resistance_zones, get_is_pivot,
                   load_data, volume_ratio, get_range_over_period)
import pandas as pd

MIN_TOUCHES = 3
LOOKBACK = 200
RANGE_MULTIPLE = 2
MRSI_PERIOD = 200

class BreakOutDetection:
    def __init__(self, symbol, min_touches=MIN_TOUCHES, lookback=LOOKBACK, range_multiple=RANGE_MULTIPLE, mrsi_period=MRSI_PERIOD):
        self.symbol = symbol
        self.df = load_data(symbol)
        if self.df.empty:
            return
        is_pivot_list = get_is_pivot(self.df, 5)
        self.df["is_pivot"] = is_pivot_list
        resistance_zones = find_resistance_zones(
            self.df, 
            min_touches=min_touches, 
            lookback=lookback,
            range_multiple=range_multiple
        )
        self.mrsi = calculate_mrsi(self.df, mrsi_period)
        self.mrsi_slope = calculate_slope(self.mrsi, period=1)
        self.ma_5 = calculate_sma(self.df, period=5, exclude_current=True)
        self.ma_50 = calculate_sma(self.df, period=50)
        self.ma_50_slope = calculate_slope(self.ma_50, period=1)
        self.ma_150 = calculate_sma(self.df, period=150)
        self.volume_ratio = volume_ratio(self.df, period=5)
        self.range_over_period = get_range_over_period(self.df, period=50)
    
        (
          self.df, 
          self.mrsi, 
          self.mrsi_slope,
          self.ma_5,
          self.ma_50, 
          self.ma_50_slope, 
          self.ma_150, 
          self.volume_ratio, 
          self.range_over_period 
        ) = filter_common_dates([
          self.df, 
          self.mrsi, 
          self.mrsi_slope,
          self.ma_5,
          self.ma_50, 
          self.ma_50_slope,
          self.ma_150,
          self.volume_ratio,
          self.range_over_period
        ])
        min_time = self.df["time"].min()
        self.resistance_zone_df = pd.DataFrame(resistance_zones)
        if not self.resistance_zone_df.empty:
          self.resistance_zone_df = self.resistance_zone_df[self.resistance_zone_df["start"] >= min_time]
      
    def analyze(self):
      try:
        confirmed_breakouts = []
        last_breakout_time = None
        if self.resistance_zone_df.empty:
          return pd.DataFrame()

        for i, row in self.df.iterrows():
          if i < 2: continue
          
          cur_high, cur_low, cur_open, cur_close, cur_time = row["high"], row["low"], row["open"], row["close"], row["time"]
          # if cur_close <= cur_open: continue
            
          # if cur_time == datetime.date(2024, 2, 6):
          #   print(cur_high, cur_low, cur_open, cur_close, cur_time)
            
          # Bearish candle - close is more than 10% below high then skip
          is_bearish = cur_high > cur_close * 1.1
          if is_bearish:
            continue
          
          # Volume condition
          cur_volume_ratio = self.volume_ratio.iloc[i]["Volume Ratio"]
          if cur_volume_ratio < 2:
            continue
          
          # Range condition
          range_to_exceed = self.range_over_period.iloc[i]["Range"]
          prev_high = self.df.iloc[i-1]["high"]
          cur_max_range = cur_high - prev_high
          does_exceed_range = cur_max_range > range_to_exceed * 1.5
          if not does_exceed_range:
            continue
          
          # Greater than MA 50 and MA 150
          cur_ma_50 = self.ma_50.iloc[i]["MA 50"]
          cur_ma_150 = self.ma_150.iloc[i]["MA 150"]
          if cur_low < cur_ma_50 or cur_low < cur_ma_150:
            continue
      
          # MA 50 slope upwards
          cur_ma_50_slope = self.ma_50_slope.iloc[i]["MA 50 Slope"]
          if cur_ma_50_slope <= 0:
            continue
      
          # MRSI condition
          cur_mrsi = self.mrsi.iloc[i]["MRSI"]
          cur_mrsi_slope = self.mrsi_slope.iloc[i]["MRSI Slope"]
          if cur_mrsi < 0 or cur_mrsi_slope < 0:
            continue
      
          lookback_date = cur_time - timedelta(days=400)
          selected_zones_df = self.resistance_zone_df[
            (self.resistance_zone_df["start"] >= lookback_date) &
            (self.resistance_zone_df["end"] <= cur_time)
          ]
          if len(selected_zones_df) == 0:
            continue
      
          if selected_zones_df["end"].max() > cur_time - timedelta(days=2):
            continue

          # Select the zone with the highest price
          resistance_upper = selected_zones_df["upper"].max()
          selected_zone = selected_zones_df.loc[selected_zones_df["upper"].idxmax()]
          between_zone_df = self.df[(self.df["time"] > selected_zone["end"]) & (self.df["time"] < cur_time)]
          is_high_high = cur_close > between_zone_df["high"].max() 
          above_resistance = cur_high > resistance_upper * 1.01
          if not above_resistance or not is_high_high:
            continue
          
          # Skip if the last breakout was within the last 5 days
          if last_breakout_time and (cur_time - last_breakout_time) < timedelta(days=5):
            continue
          last_breakout_time = cur_time
              
          confirmed_breakouts.append({
            "symbol": self.symbol,
            "time": cur_time,
            "high": cur_high,
            "low": cur_low,
            "open": cur_open,
            "close": cur_close,
            "volume": row["volume"],
            "cur_max_range": cur_max_range,
            "range_to_exceed": range_to_exceed,
            "mrsi": cur_mrsi,
            "mrsi_slope": cur_mrsi_slope,
            "volume_ratio": cur_volume_ratio,
            "ma_50": cur_ma_50,
            "ma_150": cur_ma_150,
            "ma_50_slope": cur_ma_50_slope,
            "resistance": resistance_upper
          })
        return pd.DataFrame(confirmed_breakouts)  
      except Exception as e:
        print(f"Error analyzing {self.symbol}: {e}")
        return pd.DataFrame()
