"""API contract shared by frontend and backend. Change it only by agreement."""
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

MAX_INPUT_CHARS = 8000
Status = Literal["confirmed", "unclear", "missing"]
ChangeType = Literal["new", "modified", "pending", "conflicting"]


class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)


class Requirement(Strict):
    id: str
    name: str
    status: Status
    # Exact phrase copied from the client's text; null when status is "missing".
    evidence: str | None = None
    note: str | None = None


class Factors(Strict):
    functional: int = Field(ge=1, le=5)
    cost: int = Field(ge=1, le=5)
    dependency: int = Field(ge=1, le=5)
    rework: int = Field(ge=1, le=5)


class Question(Strict):
    id: str
    text: str
    reason: str
    requirement_id: str | None = None
    factors: Factors
    priority_score: float = Field(ge=1, le=5)  # calculated in Python


class Brief(Strict):
    title: str
    summary: str
    deliverables: list[str]


class Analysis(Strict):
    requirements: list[Requirement]
    ambiguities: list[str]
    missing_information: list[str]
    suggestions: list[str]
    questions: list[Question]
    brief: Brief


class AnalyzeRequest(Strict):
    project_request: str = Field(min_length=1, max_length=MAX_INPUT_CHARS)


class Change(Strict):
    id: str
    type: ChangeType
    requirement_id: str | None = None  # null for brand-new requirements
    before: str | None = None
    after: str
    evidence: str  # exact phrase from the new notes


class RefineRequest(Strict):
    previous_brief: Analysis
    new_notes: str = Field(min_length=1, max_length=MAX_INPUT_CHARS)

    @field_validator("previous_brief")
    @classmethod
    def has_requirements(cls, value: Analysis) -> Analysis:
        if not value.requirements:
            raise ValueError("previous_brief has no requirements")
        return value


class RefineResponse(Strict):
    changes: list[Change]
