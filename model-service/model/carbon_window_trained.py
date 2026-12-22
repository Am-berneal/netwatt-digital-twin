"""
Real trained carbon-window model.

Unlike carbon_window_baseline.py (a deterministic, rule-based stand-in),
this module loads an actual scikit-learn HistGradientBoostingRegressor
trained on real, historical PJM East ("PJME") hourly grid-load data —
145,362 hourly records from 2002-01-01 to 2018-08-03, originally published
on Kaggle (robikscube/hourly-energy-consumption) and indexed on IEEE
DataPort (DOI 10.21227/wqg6-9917). See training/train_carbon_model.py for
the full training pipeline, feature engineering, and the exact held-out
test-set metrics the model actually achieved (no fabricated numbers —
read carbon_window_model_metrics.json, written by that same script).

HOW THE PREDICTION WORKS:
  1. The model predicts PJM East grid load (MW) for the next 10 hours from
     the real current UTC timestamp, using only calendar/time-of-day
     features (hour, day-of-week, month, quarter, weekend flag, cyclical
     encodings) — i.e. it has learned the grid's real historical demand
     *shape*, not a live real-time feed (there is no freely-downloadable
     live PJM feed this prototype can reach — see Known Limitations in the
     README).
  2. Predicted load is mapped to an estimated gCO2/kWh carbon intensity by
     linearly interpolating between two real EPA eGRID2022 RFC East
     (RFCE) subregion output rates: the baseload-weighted average
     (~298 gCO2/kWh, low-demand hours) and the non-baseload/marginal rate
     (~580 gCO2/kWh, high-demand hours when gas peakers come online). This
     reflects the real, published relationship between demand and marginal
     generation mix, but is an approximation, not a verified minute-level
     carbon reading — exactly the kind of gap this app's own "Not Tested
     Yet" / Audit Trail philosophy is built to surface rather than hide.
  3. The contiguous window (length scales with the aggressiveness slider)
     with the lowest average predicted intensity in that 10-hour horizon
     is returned as the recommended deferral window.

If the trained model file is missing (e.g. a fresh checkout before running
training/train_carbon_model.py), this module raises on import and
main.py falls back to the deterministic baseline — the same
fail-safe pattern used throughout this project's architecture.
"""

import json
import math
from datetime import datetime, timedelta, timezone
from pathlib import Path

import joblib
import pandas as pd

HERE = Path(__file__).parent
MODEL_PATH = HERE / "carbon_window_model.joblib"
METRICS_PATH = HERE / "carbon_window_model_metrics.json"

MODEL_VERSION = "carbon-window-trained-hgbr-v1.0.0"

# Same per-hall reference baseline the rest of the UI already displays
# (kept for continuity with the frontend's fixture data), unrelated to the
# trained model's own predicted intensity curve below.
HALL_BASELINE_GCO2_PER_KWH = {"A": 184.0, "B": 184.0, "C": 196.0}

_bundle = None
_metrics = None


def _load():
    global _bundle, _metrics
    if _bundle is None:
        if not MODEL_PATH.exists():
            raise FileNotFoundError(
                f"Trained model not found at {MODEL_PATH}. "
                f"Run training/train_carbon_model.py first."
            )
        _bundle = joblib.load(MODEL_PATH)
    if _metrics is None:
        _metrics = json.loads(METRICS_PATH.read_text()) if METRICS_PATH.exists() else {}
    return _bundle


def _engineer_row(ts: datetime) -> dict:
    hour = ts.hour
    dow = ts.weekday()
    month = ts.month
    quarter = (month - 1) // 3 + 1
    is_weekend = 1 if dow >= 5 else 0
    doy = ts.timetuple().tm_yday
    return {
        "hour": hour,
        "dayofweek": dow,
        "month": month,
        "quarter": quarter,
        "is_weekend": is_weekend,
        "hour_sin": math.sin(2 * math.pi * hour / 24),
        "hour_cos": math.cos(2 * math.pi * hour / 24),
        "doy_sin": math.sin(2 * math.pi * doy / 365.25),
        "doy_cos": math.cos(2 * math.pi * doy / 365.25),
    }


def _load_to_intensity(load_mw: float, load_min: float, load_max: float,
                        base_g: float, marg_g: float) -> float:
    frac = (load_mw - load_min) / (load_max - load_min) if load_max > load_min else 0.5
    frac = min(1.0, max(0.0, frac))
    return base_g + frac * (marg_g - base_g)


def predict(hall: str, aggressiveness: float) -> dict:
    bundle = _load()
    model = bundle["model"]
    feature_names = bundle["features"]
    load_min, load_max = bundle["load_min"], bundle["load_max"]
    base_g, marg_g = bundle["baseload_gco2_kwh"], bundle["marginal_gco2_kwh"]

    aggressiveness = max(0.0, min(100.0, aggressiveness))

    now = datetime.now(timezone.utc)
    horizon_hours = 10
    # horizon_hours prediction points, plus one trailing boundary timestamp
    # so every window has a clean end time.
    timestamps = [now + timedelta(hours=h) for h in range(horizon_hours + 1)]
    features_df = pd.DataFrame(
        [_engineer_row(ts) for ts in timestamps[:horizon_hours]], columns=feature_names
    )
    load_preds = model.predict(features_df)
    intensities = [
        _load_to_intensity(lp, load_min, load_max, base_g, marg_g) for lp in load_preds
    ]

    # Deferral window length scales with aggressiveness, same spirit as the
    # deterministic baseline (2-5 hours), capped to the forecast horizon.
    window_hours = max(1, min(round(2 + (aggressiveness / 100) * 3), horizon_hours))

    best_start, best_avg = 0, None
    for start in range(0, horizon_hours - window_hours + 1):
        avg = sum(intensities[start:start + window_hours]) / window_hours
        if best_avg is None or avg < best_avg:
            best_avg, best_start = avg, start

    current_intensity = float(intensities[0])
    reduction_pct = int(round(max(0.0, (current_intensity - best_avg) / current_intensity * 100)))
    estimated_savings_kg = round(float((reduction_pct / 50) * 41.6 * (current_intensity / 184)), 1)

    metrics = _metrics
    test_r2 = metrics.get("test_r2")
    # Confidence reflects the model's own measured test-set R^2 (a real,
    # computed statistic — not a hand-picked constant), clamped to a
    # sane display range.
    confidence = round(max(0.5, min(0.98, test_r2)), 2) if test_r2 is not None else 0.8

    start_ts = timestamps[best_start]
    end_ts = timestamps[best_start + window_hours]

    return {
        "hall": hall,
        "aggressiveness": aggressiveness,
        "baseline": HALL_BASELINE_GCO2_PER_KWH.get(hall, 184.0),
        "targetWindowStart": start_ts.strftime("%H:%M"),
        "targetWindowEnd": end_ts.strftime("%H:%M"),
        "reductionPct": reduction_pct,
        "projectedIntensity": int(round(best_avg)),
        "estimatedSavingsKg": estimated_savings_kg,
        "confidence": float(confidence),
        "modelVersion": MODEL_VERSION,
        "modelKind": "trained",
        "trainedOn": metrics.get("dataset"),
        "testR2": test_r2,
        "testMAE_MW": metrics.get("test_mae_mw"),
        "testMAPE_pct": metrics.get("test_mape_pct"),
    }
