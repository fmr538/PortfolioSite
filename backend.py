from __future__ import annotations

from datetime import datetime, timezone
from typing import List, Optional

import numpy as np
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field


class VelItem(BaseModel):
    id: int
    vx_true: float
    vy_true: float
    vx_pred: float
    vy_pred: float


class Metrics(BaseModel):
    mae: float
    rmse: float


class VelResponse(BaseModel):
    generated_at: str
    items: List[VelItem]
    metrics: Optional[Metrics] = None


app = FastAPI(title="VX/VY API")

# If your frontend runs on a different origin, keep CORS.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

rng = np.random.default_rng(7)

# Replace this with your real ML model. Example patterns:
# - scikit: joblib.load("model.joblib").predict(X)
# - torch: load_state_dict + model(x).detach().cpu().numpy()
def ml_predict(vx_true: np.ndarray, vy_true: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    # Dummy "model": add structured bias + noise
    noise = rng.normal(0, 0.10, size=vx_true.shape)
    vx_pred = 0.95 * vx_true + 0.05 * np.sin(vy_true * 3.0) + noise
    vy_pred = 0.95 * vy_true + 0.05 * np.cos(vx_true * 3.0) + noise
    return vx_pred, vy_pred

@app.get("/")
def root():
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://127.0.0.1:5173", "http://localhost:5173"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    return {
        "ok": True,
        "try": ["/docs", "/api/velocities?n=50"]
    }



@app.get("/api/velocities", response_model=VelResponse)
def get_velocities(n: int = 50) -> VelResponse:
    n = int(np.clip(n, 1, 300))

    # Ground truth (known). Replace with your real source (dataset, simulator, sensor, etc.)
    vx_true = rng.uniform(-2.0, 2.0, size=(n,))
    vy_true = rng.uniform(-2.0, 2.0, size=(n,))

    vx_pred, vy_pred = ml_predict(vx_true, vy_true)

    err = np.sqrt((vx_pred - vx_true) ** 2 + (vy_pred - vy_true) ** 2)
    mae = float(np.mean(np.abs(err)))
    rmse = float(np.sqrt(np.mean(err ** 2)))

    items = [
        VelItem(
            id=i,
            vx_true=float(vx_true[i]),
            vy_true=float(vy_true[i]),
            vx_pred=float(vx_pred[i]),
            vy_pred=float(vy_pred[i]),
        )
        for i in range(n)
    ]

    return VelResponse(
        generated_at=datetime.now(timezone.utc).isoformat(),
        items=items,
        metrics=Metrics(mae=mae, rmse=rmse),
    )
