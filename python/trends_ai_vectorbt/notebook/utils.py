import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler
from xgboost import XGBClassifier, XGBRegressor
from sklearn.metrics import accuracy_score, f1_score, confusion_matrix, classification_report, mean_squared_error, mean_absolute_error, r2_score
from sklearn.datasets import make_classification
import matplotlib.pyplot as plt
import xgboost
from tqdm import tqdm
import plotly.express as px
import yfinance as yf
import pandas_ta as ta
import os
import plotly.graph_objects as go
from sklearn.metrics import precision_recall_curve, roc_curve, auc


def ema_crossover(df):
    columns = ["high", "open", "low", "close"]
    mean_price = df[columns].mean(axis=1)
    ema_short = mean_price.ewm(span=5, adjust=False).mean()
    ema_long = mean_price.ewm(span=23, adjust=False).mean()
    df['ema_crossover'] = ema_short / ema_long


def macdh(df):
    df['macdh'] = df.ta.macd(
        close="close",
        fast=12,
        slow=26,
        signal=9
    )['MACDh_12_26_9']


def ma_features(df):
    df['returns'] = df.close.pct_change()
    df['log_ma_7'] = np.log(df.close / df.close.rolling(7).mean().shift(1))
    df['log_ma_14'] = np.log(df.close / df.close.rolling(14).mean().shift(1))
    df['log_ma_28'] = np.log(df.close / df.close.rolling(28).mean().shift(1))


def get_values_at_sd(series, multiplier):
    mean = series.mean()
    std_dev = series.std()

    value_at_1_sd = mean + (multiplier * std_dev)
    value_at_minus_1_sd = mean - (multiplier * std_dev)

    return value_at_minus_1_sd, value_at_1_sd


def map_label(x, lower, upper):
    if x <= lower:
        return 0
    if x >= upper:
        return 2
    return 1

def smooth_labels(series):
    # First, handle the direct mappings
    result = series.map({0: 0, 2: 1})
    
    # For values of 1, we need to look at the previous 7 values
    mask_ones = series == 1
    
    # Count the occurrences of 0 and 2 in the previous 7 values
    rolling_zeros = series.eq(0).rolling(window=7, min_periods=1).sum().shift()
    rolling_twos = series.eq(2).rolling(window=7, min_periods=1).sum().shift()
    
    # Where the value is 1, set it based on the counts
    result.loc[mask_ones] = (rolling_twos >= rolling_zeros).astype(int)
    
    return result

def get_label(df, past_n, future_n, sd_multipler):
    labels = []
    percent_change = []
    past, future = [], []
    for i in range(past_n, len(df) - future_n):
        past_present_df = df.iloc[i - past_n: i]
        future_df = df.iloc[i + 1: i + 1 + future_n]
        mean_in_past_present = past_present_df.close.mean()
        mean_in_future = future_df.close.mean()
        high_or_low = 1 if mean_in_future > mean_in_past_present else 0
        labels.append(high_or_low)
        percent_change.append((mean_in_future - mean_in_past_present) / mean_in_past_present)
        # past.append(past_present_df.close.tolist())
        # future.append(future_df.close.tolist())

    final_df = df.iloc[past_n: len(df) - future_n].copy()
    final_df['label'] = labels
    # final_df['past'] = past
    # final_df['future'] = future
    final_df['label_percent_change'] = percent_change

    if sd_multipler:
        lower, upper = get_values_at_sd(final_df.label_percent_change, sd_multipler)
        final_df['label'] = smooth_labels(final_df.label_percent_change.map(lambda x: map_label(x, lower, upper)))
    return final_df


def get_data(symbol, start="2004-01-01", end=None):
    fpath = f"data/{symbol}_raw.csv"
    df = yf.download(
        symbol.replace(".", "-"),
        start=start,
        end=end
    ).reset_index().drop(columns=['Adj Close'])
    df["Date"] = df["Date"].dt.strftime("%Y-%m-%d")
    df = df.rename(
        columns={
            "Date": "datetime",
            "Open": "open",
            "High": "high",
            "Low": "low",
            "Close": "close",
            "Volume": "volume"
        }
    )
    df = df[['datetime', 'open', 'high', 'low', 'close', 'volume']]
    df.to_csv(fpath, index=False)
    return df


def test_eval(symbol, df, feature_cols, preprocess_func, past_n, future_n, sd_multipler=None, regressor=False):
    label_col = 'label' if not regressor else 'label_percent_change'
    test_frac = 0.2
    n_train_rows = int(len(df) * (1 - test_frac))
    train_df = preprocess_func(df.iloc[:n_train_rows].copy(), past_n, future_n, sd_multipler).dropna()
    test_df = preprocess_func(df.iloc[n_train_rows:].copy(), past_n, future_n, sd_multipler).dropna()

    X_test, X_train = test_df[feature_cols], train_df[feature_cols]
    y_test, y_train = test_df[label_col], train_df[label_col]

    scaler = StandardScaler()
    X_train = scaler.fit_transform(X_train)
    X_test = scaler.transform(X_test)

    if not regressor:
        model = XGBClassifier(n_estimators=100, max_depth=4, learning_rate=0.1, objective='binary:logistic',
                          random_state=42)
    else:
        model = XGBRegressor(
            n_estimators=100,
            learning_rate=0.1,
            max_depth=5,
            min_child_weight=1,
            subsample=0.8,
            colsample_bytree=0.8,
            objective='reg:squarederror',
            random_state=42
        )
        
    model.fit(X_train, y_train)

    y_train_pred = model.predict(X_train)
    train_df['predicted'] = y_train_pred

    y_pred = model.predict(X_test)
    test_df['predicted'] = y_pred
    
    if not regressor:
        y_train_pred_prob = model.predict_proba(X_train)[:, 1]
        train_df['predicted_prob'] = y_train_pred_prob.round(2)

        y_pred_prob = model.predict_proba(X_test)[:, 1]
        test_df['predicted_prob'] = y_pred_prob.round(2)

        accuracy = accuracy_score(test_df[label_col], test_df['predicted'])
        f1 = f1_score(test_df[label_col], test_df['predicted'], average="weighted")
        class_report = classification_report(test_df[label_col], test_df['predicted'])
        print(f"[{symbol}] F1: {f1:2f} ACCURACY: {accuracy:2f}")
        return dict(symbol=symbol, f1=f1, accuracy=accuracy), train_df, test_df, model
    mse = mean_squared_error(test_df[label_col], test_df['predicted'])
    rmse = np.sqrt(mse)
    mae = mean_absolute_error(test_df[label_col], test_df['predicted'])
    r2 = r2_score(test_df[label_col], test_df['predicted'])
    print(f"[{symbol}] RMSE: {rmse:.4f} MAE: {mae:.4f} R²: {r2:.4f}")
    return dict(symbol=symbol, rmse=rmse, mae=mae, r2=r2), train_df, test_df, model

        


def tri_color_map(x, lower, upper):
    if x < lower:
        return 'red'
    if x > upper:
        return 'green'
    return 'orange'


def color_map(x):
    if x == 0:
        return 'red'
    if x == 1:
        return 'orange'
    return 'green'


def plot_results(symbol, df, save=False, binary=True, col_name="predicted", lower=None, upper=None):
    if col_name == 'predicted_prob' and (lower is None or upper is None):
        raise Exception('lower is None or upper is None')
    df = df.copy()
    if 'predicted' in col_name or col_name == 'label':
        if not binary:
            df['color'] = df[col_name].map(color_map)
        else:
            df['color'] = df[col_name].map(lambda x: 'red' if x == 0 else 'green')
    if 'predicted_prob' in col_name:
        df['color'] = df[col_name].map(lambda x: tri_color_map(x, lower, upper))

    # Create the plot
    fig = go.Figure()

    # Add scatter plot with lines and colored markers
    for i in range(len(df) - 1):
        fig.add_trace(
            go.Scatter(
                x=df['datetime'][i:i + 2],
                y=df['close'][i:i + 2],
                mode='markers+lines',
                line=dict(color=df['color'].iloc[i]),
                marker=dict(color=df['color'].iloc[i]),
                text=df['predicted_prob'][i:i + 2],
                hoverinfo='text+y+x'
            )
        )

    # Update layout
    fig.update_layout(
        xaxis_title='Datetime',
        yaxis_title='Close Price',
        width=1250,
        height=600,
        showlegend=False
    )

    if save:
        fig.write_html(f'img/{symbol}.html')
    else:
        fig.show()
