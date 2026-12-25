"""DynaPIN research API. Synthetic experiments only; never accepts PIN values."""
from __future__ import annotations

import sys
from pathlib import Path
from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "research"))

from dynapin_research.simulator import run_experiment  # noqa: E402

app = FastAPI(
    title="DynaPIN Research API",
    version="0.3.2",
    description="Synthetic observer experiments. No real credentials are accepted.",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

class ExperimentRequest(BaseModel):
    trials: int = Field(default=10000, ge=100, le=100000)
    seed: int = Field(default=42, ge=0, le=2147483647)
    pin_length: int = Field(default=4, ge=1, le=12)
    partial_knowledge_fraction: float = Field(default=0.5, ge=0, le=1)
    touch_accuracy: float = Field(default=0.8, ge=0, le=1)
    label_read_accuracy: float = Field(default=0.5, ge=0, le=1)

@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "dynapin-research-api", "version": "0.3.2"}

@app.post("/api/experiment")
def experiment(request: ExperimentRequest) -> dict:
    try:
        results = run_experiment(
            trials=request.trials,
            seed=request.seed,
            pin_length=request.pin_length,
            partial_knowledge_fraction=request.partial_knowledge_fraction,
            touch_accuracy=request.touch_accuracy,
            label_read_accuracy=request.label_read_accuracy,
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc

    return {
        "schema_version": "1.1",
        "experiment": "dynapin_adaptive_observer_synthetic",
        "seed": request.seed,
        "trials_per_cell": request.trials,
        "pin_length": request.pin_length,
        "observer_parameters": {
            "partial_knowledge_fraction": request.partial_knowledge_fraction,
            "touch_accuracy": request.touch_accuracy,
            "label_read_accuracy": request.label_read_accuracy,
        },
        "synthetic_data_only": True,
        "interpretation_warning": (
            "Parameterized toy observer models for research pipeline validation only; "
            "not empirical security evidence."
        ),
        "results": [item.to_dict() for item in results],
    }

# Serve the Vite build from the same origin in Docker/Hugging Face Spaces.
DIST = ROOT / "dist"
if DIST.exists():
    app.mount("/assets", StaticFiles(directory=DIST / "assets"), name="assets")

    @app.get("/{full_path:path}", include_in_schema=False)
    def frontend(full_path: str):
        candidate = (DIST / full_path).resolve()
        if full_path and candidate.is_file() and DIST.resolve() in candidate.parents:
            return FileResponse(candidate)
        return FileResponse(DIST / "index.html")
