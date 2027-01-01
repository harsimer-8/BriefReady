"""API contract shared by frontend and backend. Change it only by agreement."""
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

MAX_INPUT_CHARS = 8000
Status = Literal["confirmed", "unclear", "missing"]
ChangeType = Literal["new", "modified", "pending", "conflicting"]
Level = Literal["low", "medium", "high"]
Basis = Literal["client_stated", "ai_inferred"]
RiskCategory = Literal["confirmed_scope_change", "potential_scope_expansion",
                       "inferred_risk"]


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
    requirement_id: str | None = None  # for new items, the id Python assigned
    before: str | None = None
    after: str
    evidence: str  # exact phrase from the new notes


def _unique_ids(analysis: Analysis) -> Analysis:
    ids = [r.id for r in analysis.requirements]
    if not ids:
        raise ValueError("analysis has no requirements")
    if len(ids) != len(set(ids)):
        raise ValueError("requirement ids must be unique")
    return analysis


class RefineRequest(Strict):
    previous_brief: Analysis
    new_notes: str = Field(min_length=1, max_length=MAX_INPUT_CHARS)

    @field_validator("previous_brief")
    @classmethod
    def valid_brief(cls, value: Analysis) -> Analysis:
        return _unique_ids(value)


class RefineResponse(Strict):
    changes: list[Change]
    updated_analysis: Analysis
    warnings: list[str] = []


class InsightsRequest(Strict):
    analysis: Analysis
    changes: list[Change] = []
    new_notes: str | None = Field(default=None, max_length=MAX_INPUT_CHARS)

    @field_validator("analysis")
    @classmethod
    def valid_analysis(cls, value: Analysis) -> Analysis:
        return _unique_ids(value)

    @model_validator(mode="after")
    def changes_match(self) -> "InsightsRequest":
        known = {r.id for r in self.analysis.requirements}
        if any(c.requirement_id and c.requirement_id not in known for c in self.changes):
            raise ValueError("a change refers to an unknown requirement id")
        if self.changes and not self.new_notes:
            raise ValueError("new_notes is required when changes are sent")
        return self


class Impact(Strict):
    id: str
    requirement_id: str
    affected_component: str
    explanation: str
    level: Level
    reasoning: str
    basis: Basis
    evidence: str | None = None  # client quote, only when basis is client_stated


class StressScenario(Strict):
    id: str
    description: str
    requirement_ids: list[str] = Field(min_length=1)
    what_could_go_wrong: str
    clarify_or_test: str
    severity: Level


class Risk(Strict):
    id: str
    category: RiskCategory
    description: str
    requirement_ids: list[str]
    explanation: str
    evidence: str | None = None
    consequence: str
    severity: Level
    recommended_action: str


class InsightsResponse(Strict):
    impacts: list[Impact]  # potential impacts, all need human review
    stress_tests: list[StressScenario]  # AI-generated, not client requirements
    risks: list[Risk]
    warnings: list[str] = []
