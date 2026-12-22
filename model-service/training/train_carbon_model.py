"""
Trains the real carbon-window model used by model-service.

DATA SOURCE (real, public):
  PJM Hourly Energy Consumption ("PJME" / PJM East region), 2002-01-01 to
  2018-08-03, 145,366 hourly load records in megawatts.
  - Originally published on Kaggle by robikscube:
    https://www.kaggle.com/datasets/robikscube/hourly-energy-consumption
  - Also indexed on IEEE DataPort:
    https://ieee-dataport.org/documents/pjm-hourly-energy-consumption
    (DOI 10.21227/wqg6-9917)
  - Mirrored as a public CSV on GitHub (used here to fetch it offline):
    https://github.com/panambY/Hourly_Energy_Consumption
  PJM East covers the mid-Atlantic, including the Ashburn, VA corridor this
  app's fixture data is set in.

EMISSION-FACTOR SOURCE (real, public):
  US EPA eGRID2022 Summary Tables, RFCE (RFC East) subregion — the eGRID
  subregion PJM's mid-Atlantic footprint falls in:
    https://www.epa.gov/egrid/summary-data
  - Total (baseload-weighted) output rate:      657.4 lb CO2/MWh
  - Non-baseload (marginal/peaker) output rate: 1,278.7 lb CO2/MWh
  Converted to gCO2/kWh (x 453.592 g/lb, / 1000 kWh/MWh):
  - Baseload   ~= 298 gCO2/kWh  (low-demand hours: nuclear/hydro/wind-heavy)
  - Marginal   ~= 580 gCO2/kWh  (high-demand hours: gas peakers come online)

WHAT'S REAL VS. MODELED:
  The trained model's regression target (load, in MW) is 100% real,
  historical, measured grid data. There is no public, freely-downloadable
  minute-by-minute carbon-intensity time series for PJM covering this
  period, so the gCO2/kWh curve is derived from the model's predicted load
  via a linear interpolation between the two real eGRID anchor points
  above. This is a documented approximation of the real "higher demand ->
  dirtier marginal generation" relationship eGRID itself describes, not a
  claim of minute-level verified carbon-intensity accuracy. See the honesty
  note in model/carbon_window_baseline.py for the same spirit applied here.
"""

import json
import time
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.metrics import mean_absolute_error, r2_score, root_mean_squared_error

HERE = Path(__file__).parent
DATA_PATH = HERE / "data" / "PJME_hourly.csv"
MODEL_OUT = HERE.parent / "model" / "carbon_window_model.joblib"
METRICS_OUT = HERE.parent / "model" / "carbon_window_model_metrics.json"

# Real eGRID2022 RFCE (RFC East) output emission rates, lb/MWh -> gCO2/kWh.
LB_PER_MWH_TO_G_PER_KWH = 453.592 / 1000
RFCE_BASELOAD_LB_MWH = 657.4
RFCE_NONBASELOAD_LB_MWH = 1278.7
BASELOAD_GCO2_KWH = round(RFCE_BASELOAD_LB_MWH * LB_PER_MWH_TO_G_PER_KWH, 1)
MARGINAL_GCO2_KWH = round(RFCE_NONBASELOAD_LB_MWH * LB_PER_MWH_TO_G_PER_KWH, 1)


def engineer_features(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    df["hour"] = df.index.hour
    df["dayofweek"] = df.index.dayofweek
    df["month"] = df.index.month
    df["quarter"] = df.index.quarter
    df["dayofyear"] = df.index.dayofyear
    df["is_weekend"] = (df.index.dayofweek >= 5).astype(int)
    # Cyclical encodings so hour 23 and hour 0 are neighbors, not opposites.
    df["hour_sin"] = np.sin(2 * np.pi * df["hour"] / 24)
    df["hour_cos"] = np.cos(2 * np.pi * df["hour"] / 24)
    df["doy_sin"] = np.sin(2 * np.pi * df["dayofyear"] / 365.25)
    df["doy_cos"] = np.cos(2 * np.pi * df["dayofyear"] / 365.25)
    return df


FEATURES = [
    "hour", "dayofweek", "month", "quarter", "is_weekend",
    "hour_sin", "hour_cos", "doy_sin", "doy_cos",
]


def main():
    print(f"Loading real PJM East hourly load data from {DATA_PATH} ...")
    raw = pd.read_csv(DATA_PATH, parse_dates=["Datetime"], index_col="Datetime")
    raw = raw.rename(columns={"PJME_MW": "load_mw"}).sort_index()
    raw = raw[~raw.index.duplicated(keep="first")]
    print(f"Loaded {len(raw):,} real hourly records "
          f"({raw.index.min()} to {raw.index.max()})")

    df = engineer_features(raw)

    # Same split strategy the dataset's own Kaggle notebooks use: hold out
    # the final year as a true out-of-time test set.
    split_date = df.index.max() - pd.Timedelta(days=365)
    train = df[df.index <= split_date]
    test = df[df.index > split_date]
    print(f"Train: {len(train):,} rows through {split_date.date()}")
    print(f"Test:  {len(test):,} rows ({split_date.date()} onward, held out)")

    X_train, y_train = train[FEATURES], train["load_mw"]
    X_test, y_test = test[FEATURES], test["load_mw"]

    model = HistGradientBoostingRegressor(
        max_iter=300,
        max_depth=8,
        learning_rate=0.08,
        random_state=42,
    )
    t0 = time.time()
    model.fit(X_train, y_train)
    train_seconds = round(time.time() - t0, 1)

    preds = model.predict(X_test)
    mae = round(mean_absolute_error(y_test, preds), 1)
    rmse = round(root_mean_squared_error(y_test, preds), 1)
    r2 = round(r2_score(y_test, preds), 4)
    mape = round(float(np.mean(np.abs((y_test - preds) / y_test))) * 100, 2)

    print(f"\nTest-set metrics (held-out final year, never seen in training):")
    print(f"  MAE:  {mae:,} MW")
    print(f"  RMSE: {rmse:,} MW")
    print(f"  MAPE: {mape}%")
    print(f"  R^2:  {r2}")

    # Load range used to normalize predicted load into [0, 1] before mapping
    # to the carbon-intensity anchor points.
    load_min = float(df["load_mw"].quantile(0.02))
    load_max = float(df["load_mw"].quantile(0.98))

    MODEL_OUT.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(
        {
            "model": model,
            "features": FEATURES,
            "load_min": load_min,
            "load_max": load_max,
            "baseload_gco2_kwh": BASELOAD_GCO2_KWH,
            "marginal_gco2_kwh": MARGINAL_GCO2_KWH,
        },
        MODEL_OUT,
    )
    print(f"\nSaved trained model -> {MODEL_OUT} ({MODEL_OUT.stat().st_size:,} bytes)")

    metrics = {
        "trained_at_utc": pd.Timestamp.now(tz="UTC").isoformat(),
        "algorithm": "sklearn.ensemble.HistGradientBoostingRegressor",
        "dataset": "PJM Hourly Energy Consumption (PJME, PJM East), Kaggle/IEEE DataPort",
        "dataset_rows": int(len(df)),
        "train_rows": int(len(train)),
        "test_rows": int(len(test)),
        "test_period": f"{split_date.date()} to {df.index.max().date()}",
        "train_seconds": train_seconds,
        "test_mae_mw": mae,
        "test_rmse_mw": rmse,
        "test_mape_pct": mape,
        "test_r2": r2,
        "emission_factor_source": "EPA eGRID2022 Summary Tables, RFCE (RFC East) subregion",
        "baseload_gco2_kwh": BASELOAD_GCO2_KWH,
        "marginal_gco2_kwh": MARGINAL_GCO2_KWH,
    }
    METRICS_OUT.write_text(json.dumps(metrics, indent=2))
    print(f"Saved metrics -> {METRICS_OUT}")


if __name__ == "__main__":
    main()
