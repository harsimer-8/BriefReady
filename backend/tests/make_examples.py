"""Writes docs/api-examples.json. Run from backend/: python -m tests.make_examples"""
import json
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))

from app.services.analyzer import build_refinement  # noqa: E402
from app.services.insights import build_insights  # noqa: E402
from helpers import (ALL_CHANGES, NOTES, changes_draft, insights_draft,  # noqa: E402
                     insights_request, previous)

examples = {
    "POST /api/brief/analyze": previous().model_dump(),
    "POST /api/brief/refine": build_refinement(
        changes_draft(ALL_CHANGES), previous(), NOTES).model_dump(),
    "POST /api/brief/insights": build_insights(
        insights_draft(), insights_request()).model_dump(),
}
target = pathlib.Path(__file__).parents[2] / "docs" / "api-examples.json"
target.parent.mkdir(exist_ok=True)
target.write_text(json.dumps(examples, indent=2) + "\n")
