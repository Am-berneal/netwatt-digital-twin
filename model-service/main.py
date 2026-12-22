from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Literal
import time

from model.carbon_window_baseline import predict, MODEL_VERSION

app = FastAPI(
    title="NetWatt Model Service",
    description="Serves the carbon-window prediction used by the Carbon Scheduler Agent. "
    "A stub/baseline model today — see model/carbon_window_baseline.py for the honesty note "
    "on what a trained version of this would need.",
    version=MODEL_VERSION,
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
    return {"ok": True, "service": "netwatt-model-service", "modelVersion": MODEL_VERSION}


@app.get("/metadata")
def metadata():
    return {
        "modelVersion": MODEL_VERSION,
        "kind": "deterministic-baseline",
        "trainedOn": None,
        "note": "Rule-based stand-in for a trained regression/GBM model. Not evaluated against held-out data.",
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
