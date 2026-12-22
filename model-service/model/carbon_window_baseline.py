"""
Carbon-window baseline model.

Honesty note (same ethos as the app's own Audit Trail "Not Tested Yet"
section): this is a deterministic, rule-based baseline, NOT a trained
model. It stands in for where a regression/GBM model — trained on actual
historical grid-intensity + facility-load telemetry — would be swapped in
once that training data exists. Keeping the interface (predict()) stable
means the API layer and the frontend never need to change when that
model is dropped in.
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
