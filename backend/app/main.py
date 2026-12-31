import logging
import os

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.schemas import Analysis, AnalyzeRequest, RefineRequest, RefineResponse
from app.services.analyzer import build_analysis, build_changes
from app.services.gemini import (GeminiError, NotConfigured, generate_changes,
                                 generate_draft)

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


def call_ai(function, *args):
    try:
        return function(*args)
    except NotConfigured:
        raise HTTPException(503, "AI service is not configured.")
    except GeminiError as exc:
        log.error("Gemini failed: %s", exc)
        raise HTTPException(502, "AI analysis failed. Please try again.")


@app.post("/api/brief/analyze", response_model=Analysis)
def analyze(payload: AnalyzeRequest) -> Analysis:
    draft = call_ai(generate_draft, payload.project_request)
    return build_analysis(draft, payload.project_request)


@app.post("/api/brief/refine", response_model=RefineResponse)
def refine(payload: RefineRequest) -> RefineResponse:
    draft = call_ai(generate_changes, payload.previous_brief, payload.new_notes)
    return RefineResponse(
        changes=build_changes(draft, payload.previous_brief, payload.new_notes))
