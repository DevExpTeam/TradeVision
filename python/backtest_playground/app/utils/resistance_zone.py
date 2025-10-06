def is_pivot_high(high, idx, pivot_period):
    if idx < pivot_period or idx >= len(high) - pivot_period:
        return False
    current_high = high[idx]
    for i in range(1, pivot_period + 1):
        if (current_high <= high[idx - i] or 
            current_high <= high[idx + i]):
            return False
    return True

def get_is_pivot(df, pivot_period=5):
    high = df["high"].values
    return [is_pivot_high(high, i, pivot_period) for i in range(len(df))]
  
def get_channel_width(df_slice, range_multiple):
    return (df_slice["high"] - df_slice["low"]).quantile(0.9) * range_multiple


def find_resistance_zones(df, min_touches, lookback, range_multiple):
    results = {}
    checked = set()
    for i in df.index:
        if i < lookback:
            continue
        # if df.iloc[i]["time"] == datetime.date(2024, 5, 6):
        #     print(df.iloc[i])
        df_slice = df.iloc[(i - lookback): i] 
        is_pivot_df = df_slice[df_slice["is_pivot"]]
        if is_pivot_df.shape[0] < min_touches:
            continue
        start_date = is_pivot_df["time"].min()
        end_date = is_pivot_df["time"].max()
        key = f"{start_date}_{end_date}"
        if key in checked:
            continue
        checked.add(key)
        # print(i, is_pivot_df)
        
        hh = is_pivot_df["high"].max()
        w = get_channel_width(df_slice, range_multiple)
        lb = hh - w
        in_bound_df = is_pivot_df.query(f"{lb} <= high <= {hh}")
        in_bound_df_len = len(in_bound_df)
        # print(f"hh: {hh}")
        # print(f"w: {w}")
        # print(f"lb: {lb}")
        # print(in_bound_df)
        if in_bound_df_len < min_touches:
            continue

        start_date = in_bound_df["time"].min()
        end_date = in_bound_df["time"].max()
        
        if (end_date - start_date).days < 30:
            continue
        key = f"{start_date}_{end_date}"
        payload = dict(start=start_date, end=end_date, upper=hh, lower=lb)
        if not key in results:
            results[key] = (payload)
    return list(results.values())
