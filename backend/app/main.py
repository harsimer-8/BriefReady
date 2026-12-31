import logging
import os

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.schemas import (Analysis, AnalyzeRequest, Change, RefineRequest,
                         RefineResponse)
from app.services.analyzer import build_analysis
from app.services.gemini import GeminiError, NotConfigured, generate_draft

load_dotenv()
log = logging.getLogger("uvicorn.error")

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
    try:
        draft = generate_draft(payload.project_request)
    except NotConfigured:
        raise HTTPException(503, "AI service is not configured.")
    except GeminiError as exc:
        log.error("Gemini failed: %s", exc)
        raise HTTPException(502, "AI analysis failed. Please try again.")
    return build_analysis(draft, payload.project_request)


@app.post("/api/brief/refine", response_model=RefineResponse)
def refine(payload: RefineRequest) -> RefineResponse:
    # MOCK: replace with real comparison in Phase 5.
    return RefineResponse(changes=[
        Change(id="c1", type="modified", requirement_id="r4",
               before="Design style: modern", after="Minimalist design",
               evidence="minimalist design"),
    ])
