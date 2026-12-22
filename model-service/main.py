from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Literal
import time

from model.carbon_window_baseline import predict as predict_baseline, MODEL_VERSION as BASELINE_VERSION

# Prefer the real trained model (model/carbon_window_model.joblib, produced by
# training/train_carbon_model.py on the real PJM East load dataset). If it
# hasn't been trained yet in this environment, fall back to the deterministic
# baseline rather than failing the service — same fail-safe layering already
# used between the frontend, the API, and this service.
from model.carbon_window_trained import (
    predict as predict_trained,
    MODEL_VERSION as TRAINED_VERSION,
    MODEL_PATH as TRAINED_MODEL_PATH,
)

if TRAINED_MODEL_PATH.exists():
    MODEL_KIND = "trained"
    ACTIVE_VERSION = TRAINED_VERSION
else:
    # Trained artifact hasn't been produced in this environment yet
    # (run training/train_carbon_model.py) — fall back to the baseline.
    predict_trained = None
    MODEL_KIND = "deterministic-baseline"
    ACTIVE_VERSION = BASELINE_VERSION


def predict(hall: str, aggressiveness: float) -> dict:
    """Use the trained model when available; fall back to the deterministic
    baseline if the trained artifact is missing or errors at request time."""
    if predict_trained is not None:
        try:
            return predict_trained(hall, aggressiveness)
        except Exception:
            pass
    return predict_baseline(hall, aggressiveness)


app = FastAPI(
    title="NetWatt Model Service",
    description="Serves the carbon-window prediction used by the Carbon Scheduler Agent. "
    "Backed by a real HistGradientBoostingRegressor trained on real PJM East hourly grid-load "
    "data when available (see model/carbon_window_trained.py and training/train_carbon_model.py); "
    "falls back to the deterministic rule-based baseline (model/carbon_window_baseline.py) if the "
    "trained artifact isn't present in this environment.",
    version=ACTIVE_VERSION,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

START_TIME = time.time()
REQUEST_COUNT = 0


class CarbonWindowRequest(BaseModel):
    hall: Literal["A", "B", "C"] = "B"
    aggressiveness: float = Field(50, ge=0, le=100)


@app.get("/health")
def health():
    return {"ok": True, "service": "netwatt-model-service", "modelVersion": ACTIVE_VERSION}


@app.get("/metadata")
def metadata():
    if MODEL_KIND == "trained":
        import json
        from pathlib import Path
        metrics_path = Path(__file__).parent / "model" / "carbon_window_model_metrics.json"
        metrics = json.loads(metrics_path.read_text()) if metrics_path.exists() else {}
        return {
            "modelVersion": ACTIVE_VERSION,
            "kind": "trained",
            "algorithm": metrics.get("algorithm"),
            "trainedOn": metrics.get("dataset"),
            "testR2": metrics.get("test_r2"),
            "testMAE_MW": metrics.get("test_mae_mw"),
            "testMAPE_pct": metrics.get("test_mape_pct"),
            "note": "Real HistGradientBoostingRegressor trained on real historical PJM East grid-load "
            "data; carbon intensity is derived from predicted load via EPA eGRID RFCE emission-rate "
            "anchors. See model/carbon_window_trained.py for the full honesty note.",
            "uptimeSeconds": round(time.time() - START_TIME, 1),
            "requestsServed": REQUEST_COUNT,
        }
    return {
        "modelVersion": ACTIVE_VERSION,
        "kind": "deterministic-baseline",
        "trainedOn": None,
        "note": "Rule-based stand-in for a trained regression/GBM model — the trained artifact "
        "(model/carbon_window_model.joblib) wasn't found, so this environment fell back to it. "
        "Run training/train_carbon_model.py to produce the trained model.",
        "uptimeSeconds": round(time.time() - START_TIME, 1),
        "requestsServed": REQUEST_COUNT,
    }


@app.post("/predict/carbon-window")
def predict_carbon_window(req: CarbonWindowRequest):
    global REQUEST_COUNT
    REQUEST_COUNT += 1
    try:
        return predict(req.hall, req.aggressiveness)
    except Exception as exc:  # pragma: no cover - defensive
        raise HTTPException(status_code=500, detail=str(exc))
