"""
Carbon-window baseline model — now the FALLBACK, not the primary model.

As of model/carbon_window_trained.py, there IS a real trained model
(a scikit-learn HistGradientBoostingRegressor trained on the real, public
PJM East hourly grid-load dataset — see training/train_carbon_model.py).
main.py uses that trained model whenever its artifact
(model/carbon_window_model.joblib) is present, and only falls back to this
deterministic, rule-based module if it isn't (e.g. a fresh checkout before
running the training script, or a runtime error loading the model file).

This module is kept deliberately simple and dependency-free (no
scikit-learn/pandas required) specifically so it can always serve as a
last-resort fallback, even in a minimal environment. Keeping its
interface (predict()) identical to the trained module's means the API
layer and the frontend never need to know or care which one actually
answered a given request — modelVersion in the response says which.
"""

MODEL_VERSION = "carbon-window-baseline-v0.3.1"

HALL_BASELINE_GCO2_PER_KWH = {"A": 184.0, "B": 184.0, "C": 196.0}


def predict(hall: str, aggressiveness: float) -> dict:
    baseline = HALL_BASELINE_GCO2_PER_KWH.get(hall, 184.0)
    aggressiveness = max(0.0, min(100.0, aggressiveness))

    reduction_pct = round(30 + (aggressiveness / 100) * 40)
    projected_intensity = round(baseline * (1 - reduction_pct / 100))
    estimated_savings_kg = round((reduction_pct / 50) * 41.6 * (baseline / 184), 1)
    window_hours = round(2 + (aggressiveness / 100) * 3)

    # A fixed, label-only confidence band — a real model would report a
    # calibrated prediction interval instead of a constant.
    confidence = 0.91 if hall == "B" else 0.84

    return {
        "hall": hall,
        "aggressiveness": aggressiveness,
        "baseline": baseline,
        "targetWindowStart": "14:00",
        "targetWindowEnd": f"{14 + window_hours}:00",
        "reductionPct": reduction_pct,
        "projectedIntensity": projected_intensity,
        "estimatedSavingsKg": estimated_savings_kg,
        "confidence": confidence,
        "modelVersion": MODEL_VERSION,
    }
