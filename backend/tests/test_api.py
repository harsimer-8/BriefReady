import pytest

pytest.importorskip("fastapi")
pytest.importorskip("httpx")

from fastapi.testclient import TestClient  # noqa: E402

from app import main  # noqa: E402
from helpers import (ALL_CHANGES, NOTES, changes_draft, insights_draft,  # noqa: E402
                     insights_request, previous)

client = TestClient(main.app)


def test_refine_endpoint(monkeypatch):
    monkeypatch.setattr(main, "generate_changes", lambda *a: changes_draft(ALL_CHANGES))
    response = client.post("/api/brief/refine", json={
        "previous_brief": previous().model_dump(), "new_notes": NOTES})
    assert response.status_code == 200
    assert set(response.json()) == {"changes", "updated_analysis", "warnings"}


def test_insights_endpoint(monkeypatch):
    monkeypatch.setattr(main, "generate_insights", lambda *a: insights_draft())
    response = client.post("/api/brief/insights", json=insights_request().model_dump())
    assert response.status_code == 200
    assert response.json()["stress_tests"]


def test_insights_failure_is_an_error_not_empty_results(monkeypatch):
    def fail(*args):
        raise main.GeminiError("bad output")

    monkeypatch.setattr(main, "generate_insights", fail)
    response = client.post("/api/brief/insights", json=insights_request().model_dump())
    assert response.status_code == 502
