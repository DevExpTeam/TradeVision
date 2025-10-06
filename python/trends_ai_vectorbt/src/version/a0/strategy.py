from typing import Type

import numpy as np
import talib
import vectorbtpro as vbt
from numba import njit


expr: str = """
SuperTrendMeterSMI[tm_smi]:
ols_signal = get_ols_slope_signal(close, @p_ols_period)
smi_signal = get_smi(high, low, close, @p_smi_k_len, @p_smi_d_len, @p_smi_thres)
tm_signal = get_tm(close, @p_tm_base_len, @p_tm_fast_len, @p_tm_med_len, @p_tm_slow_len)
medprice = @talib_medprice(high, low)
atr = @talib_atr(high, low, close, @p_st_period)
st_signal = get_st(close, medprice, atr, @p_st_multiplier)
combined_signal = get_combined_signal(smi_signal, tm_signal, st_signal, ols_signal, @p_tm_weight, @p_st_weight)
combined_signal, smi_signal, tm_signal, st_signal
"""


def get_ols_slope_signal(close, ols_period):
    if ols_period <= 0:
        return np.repeat(1, len(close))
    ma_close = talib.MA(close, timeperiod=ols_period)
    ols = vbt.OLS.run(ma_close, np.arange(len(ma_close)))
    return np.where(ols.slope <= 0, -1, 1)


def get_smi_nb(
    high: np.ndarray, low: np.ndarray, close: np.ndarray, smi_k_len: int, smi_d_len: int, smi_thres: float
) -> np.ndarray:
    smi_ema_len = 10
    ll = talib.MIN(low, timeperiod=smi_k_len)
    hh = talib.MAX(high, timeperiod=smi_k_len)
    diff = hh - ll
    rdiff = close - (hh + ll) / 2
    avg_rel = talib.EMA(talib.EMA(rdiff, timeperiod=smi_d_len), timeperiod=smi_d_len)
    avg_diff = talib.EMA(talib.EMA(diff, timeperiod=smi_d_len), timeperiod=smi_d_len)
    smi = np.where(avg_diff != 0, (avg_rel / (avg_diff / 2)) * 100, 0)
    smi_signal = talib.EMA(smi, timeperiod=smi_d_len)
    ema_signal = talib.EMA(smi, timeperiod=smi_ema_len)
    smi_positive = (smi_signal >= smi_thres) & (ema_signal >= smi_thres)
    return np.where(smi_positive, 1, -1)


def get_tm_nb(close: np.ndarray, tm_base_len: int, tm_fast_len: int, tm_med_len: int, tm_slow_len: int) -> np.ndarray:
    base_ema = talib.EMA(close, timeperiod=tm_base_len)
    fast_ema = talib.EMA(close, timeperiod=tm_fast_len)
    med_ema = talib.EMA(close, timeperiod=tm_med_len)
    slow_ema = talib.EMA(close, timeperiod=tm_slow_len)
    tm_positive = (fast_ema < base_ema) & (med_ema < base_ema) & (slow_ema < base_ema)
    return np.where(tm_positive, 1, -1)


@njit
def get_st_nb(close: np.ndarray, med_price: np.ndarray, atr: np.ndarray, st_multiplier: float) -> np.ndarray:
    matr = st_multiplier * atr
    upper = med_price + matr
    lower = med_price - matr
    st_signal = np.full(close.shape, 1)
    for i in range(1, close.shape[0]):
        cur_close, cur_upper, cur_lower = close[i], upper[i], lower[i]
        prev_upper, prev_lower = upper[i - 1], lower[i - 1]
        if cur_close > prev_upper:
            st_signal[i] = 1
        elif cur_close < prev_lower:
            st_signal[i] = -1
        else:
            st_signal[i] = st_signal[i - 1]
            if st_signal[i] > 0 and cur_lower < prev_lower:
                lower[i] = prev_lower
            if st_signal[i] < 0 and cur_upper > prev_upper:
                upper[i] = prev_upper
    return st_signal


@njit
def get_combined_signal_nb(smi_signal, tm_signal, st_signal, ols_signal, tm_weight, st_weight):
    smi_weight = max(0, 1 - tm_weight - st_weight)
    score = (smi_weight * smi_signal) + (tm_weight * tm_signal) + (st_weight * st_signal)
    return np.where((score > 0) & (ols_signal > 0), 1, 0)


TradingStrategyA0: Type[vbt.IndicatorBase] = vbt.IF.from_expr(
    expr,
    takes_1d=True,
    get_smi=get_smi_nb,
    get_tm=get_tm_nb,
    get_st=get_st_nb,
    get_combined_signal=get_combined_signal_nb,
    get_ols_slope_signal=get_ols_slope_signal,
    smi_k_len=10,
    smi_d_len=3,
    smi_thres=40,
    tm_base_len=13,
    tm_fast_len=21,
    tm_med_len=34,
    tm_slow_len=55,
    st_period=7,
    st_multiplier=3,
    st_weight=0.35,
    tm_weight=0.35,
    ols_period=50,
)
