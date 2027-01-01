from __future__ import annotations

import os
import sys
from io import StringIO
from pathlib import Path

import numpy as np
import pandas as pd
import requests
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import root_mean_squared_error
from sklearn.multioutput import MultiOutputRegressor

FEATURES = [
    "radiation",
    "solar_activity",
    "moonquakes",
    "dust",
    "micrometeorites",
    "temperature",
]
DATE_COL = "date"
WINDOW_A_START = pd.Timestamp("2019-01-01", tz="UTC")
WINDOW_A_END = pd.Timestamp("2020-12-31", tz="UTC")
LOOKBACK_DAYS = 5
TIMEOUT = 25


def load_data(source: str) -> pd.DataFrame:
    if source.startswith(("http://", "https://")):
        response = requests.get(source, timeout=TIMEOUT)
        response.raise_for_status()
        raw_text = response.text
    else:
        path = Path(source)
        if not path.is_file():
            raise FileNotFoundError(f"Could not find dataset at: {source}")
        raw_text = path.read_text(encoding="utf-8")

    df = pd.read_csv(StringIO(raw_text))
    required = [DATE_COL, *FEATURES]
    missing = [col for col in required if col not in df.columns]
    if missing:
        raise ValueError(f"Missing required columns: {missing}")

    df = df[required].copy()
    df[DATE_COL] = pd.to_datetime(df[DATE_COL], utc=True, errors="coerce").dt.floor("D")
    for col in FEATURES:
        df[col] = pd.to_numeric(df[col], errors="coerce")

    df = df.dropna(subset=[DATE_COL]).sort_values(DATE_COL)
    df = df.drop_duplicates(DATE_COL, keep="last")
    df = df.set_index(DATE_COL).asfreq("D")
    df[FEATURES] = df[FEATURES].interpolate(method="linear").bfill().ffill()
    return df.reset_index()


def create_features(df: pd.DataFrame) -> tuple[pd.DataFrame, list[str]]:
    data = df.copy()
    data["month"] = data[DATE_COL].dt.month
    data["day_of_week"] = data[DATE_COL].dt.dayofweek
    data["day_of_year"] = data[DATE_COL].dt.dayofyear

    feature_cols = ["month", "day_of_week", "day_of_year"]

    for col in FEATURES:
        for lag in range(1, LOOKBACK_DAYS + 1):
            col_name = f"{col}_lag_{lag}"
            data[col_name] = data[col].shift(lag)
            feature_cols.append(col_name)

        roll_name = f"{col}_rolling_mean_{LOOKBACK_DAYS}"
        data[roll_name] = data[col].shift(1).rolling(LOOKBACK_DAYS).mean()
        feature_cols.append(roll_name)

    return data, feature_cols


def run_forecast(df: pd.DataFrame) -> pd.DataFrame:
    featured, feature_cols = create_features(df)
    featured = featured.dropna(subset=feature_cols + FEATURES).reset_index(drop=True)

    train_df = featured[featured[DATE_COL] < WINDOW_A_START].copy()
    eval_df = featured[
        (featured[DATE_COL] >= WINDOW_A_START) & (featured[DATE_COL] <= WINDOW_A_END)
    ].copy()

    if len(train_df) < 30:
        raise RuntimeError("Not enough historical rows before 2019-01-01 to train the model.")
    if eval_df.empty:
        raise RuntimeError("No rows found in Window A (2019-01-01 to 2020-12-31).")

    X_train = train_df[feature_cols]
    y_train = train_df[FEATURES]

    X_eval = eval_df[feature_cols]
    y_eval = eval_df[FEATURES]

    model = MultiOutputRegressor(
        RandomForestRegressor(
            n_estimators=100,
            random_state=42,
            n_jobs=-1,
        )
    )
    model.fit(X_train, y_train)

    predictions = model.predict(X_eval)

    results = pd.DataFrame({"date": eval_df[DATE_COL].dt.date.astype(str)})
    print("\nWindow A (2019-01-01 to 2020-12-31) Validation RMSE:")
    for idx, col in enumerate(FEATURES):
        pred_col = predictions[:, idx]
        actual_col = y_eval[col].to_numpy()
        results[f"{col}_pred"] = pred_col
        results[f"{col}_actual"] = actual_col
        rmse = root_mean_squared_error(actual_col, pred_col)
        print(f"  {col:18s}: {rmse:.4f}")

    return results


def main():
    source = (
        sys.argv[1]
        if len(sys.argv) > 1
        else os.getenv("LUNAR_CSV_PATH", "lunar_history.csv").strip()
    )
    print(f"Loading dataset from {source}...")
    df = load_data(source)
    results = run_forecast(df)

    pd.set_option("display.width", 200)
    pd.set_option("display.max_columns", None)
    print("\nSample predictions (2019-01-01 to 2020-12-31):")
    print(results.head(10).round(4).to_string(index=False))

    output_file = "lunar_ml_window_a_predictions.csv"
    results.to_csv(output_file, index=False)
    print(f"\nSaved predictions to {output_file}")


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        raise SystemExit(f"Error: {exc}")
