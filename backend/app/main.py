import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.schemas import (Analysis, AnalyzeRequest, Change, RefineRequest,
                         RefineResponse)
from app.services.mock import sample_analysis

app = FastAPI(title="BriefReady API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(","),
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/brief/analyze", response_model=Analysis)
def analyze(payload: AnalyzeRequest) -> Analysis:
    # MOCK: ignores the input until Gemini is connected.
    return sample_analysis()


@app.post("/api/brief/refine", response_model=RefineResponse)
def refine(payload: RefineRequest) -> RefineResponse:
    # MOCK: replace with real comparison in Phase 5.
    return RefineResponse(changes=[
        Change(id="c1", type="modified", requirement_id="r4",
               before="Design style: modern", after="Minimalist design",
               evidence="minimalist design"),
    ])
