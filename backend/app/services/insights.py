"""Checks impacts, stress tests and risks. Anything that cannot be traced is dropped."""
import re

from app.schemas import (Impact, InsightsRequest, InsightsResponse, Risk,
                         StressScenario)
from app.services.analyzer import _normalise
from app.services.gemini import DraftInsights

# Money amounts and durations the model has no basis for.
ESTIMATE = re.compile(
    r"[$\u20b9\u20ac\u00a3]\s?\d+|\b(?:rs\.?|inr|usd)\s?\d+|"
    r"\b\d+\s?(?:-\s?\d+\s?)?(?:hours?|days?|weeks?|months?)\b", re.IGNORECASE)


def build_insights(draft: DraftInsights, request: InsightsRequest) -> InsightsResponse:
    requirements = {r.id: r for r in request.analysis.requirements}
    notes = _normalise(request.new_notes or "")
    quotes = [_normalise(r.evidence) for r in requirements.values() if r.evidence]
    client_text = " ".join([notes, *quotes])
    changed = {c.requirement_id for c in request.changes
               if c.type in ("new", "modified") and c.requirement_id}
    added = {c.requirement_id for c in request.changes
             if c.type == "new" and c.requirement_id
             and requirements[c.requirement_id].status == "confirmed"}
    dropped = 0

    def quoted(text: str | None) -> bool:
        if not text or not text.strip():
            return False
        needle = _normalise(text)
        return needle in notes or any(needle in q for q in quotes)

    def estimates(*texts: str) -> bool:
        return any(m.group().casefold() not in client_text
                   for t in texts for m in ESTIMATE.finditer(t))

    impacts: list[Impact] = []
    for item in draft.impacts:
        if item.requirement_id not in changed or estimates(item.explanation, item.reasoning):
            dropped += 1
            continue
        stated = item.basis == "client_stated" and quoted(item.evidence)
        impacts.append(Impact(
            **item.model_dump(exclude={"basis", "evidence"}), id=f"i{len(impacts) + 1}",
            basis="client_stated" if stated else "ai_inferred",
            evidence=item.evidence if stated else None))

    scenarios: list[StressScenario] = []
    for item in draft.stress_tests:
        ids = [i for i in item.requirement_ids if i in requirements]
        if not ids or estimates(item.description, item.what_could_go_wrong,
                                item.clarify_or_test):
            dropped += 1
            continue
        scenarios.append(StressScenario(
            **item.model_dump(exclude={"requirement_ids"}),
            id=f"s{len(scenarios) + 1}", requirement_ids=ids))

    risks: list[Risk] = []
    for item in draft.risks:
        ids = [i for i in item.requirement_ids if i in requirements]
        if (item.requirement_ids and not ids) or estimates(
                item.description, item.explanation, item.consequence,
                item.recommended_action):
            dropped += 1
            continue
        category = item.category
        if category == "confirmed_scope_change" and not added.intersection(ids):
            category = "potential_scope_expansion"
        risks.append(Risk(
            **item.model_dump(exclude={"requirement_ids", "category", "evidence"}),
            id=f"k{len(risks) + 1}", category=category, requirement_ids=ids,
            evidence=item.evidence if quoted(item.evidence) else None))

    # A contradiction must always be listed, even if the model leaves it out.
    for change in request.changes:
        rid = change.requirement_id
        if change.type != "conflicting" or not rid or any(
                rid in r.requirement_ids for r in risks):
            continue
        risks.append(Risk(
            id=f"k{len(risks) + 1}", category="inferred_risk",
            description=f"Conflicting client statements about {requirements[rid].name}.",
            requirement_ids=[rid], explanation=change.after,
            evidence=change.evidence if quoted(change.evidence) else None,
            consequence="Work may need to be redone if the wrong version is built.",
            severity="high",
            recommended_action="Ask the client which statement is correct."))

    warnings = []
    if dropped:
        warnings.append(f"{dropped} AI item(s) failed validation and were left out.")
    return InsightsResponse(impacts=impacts, stress_tests=scenarios, risks=risks,
                            warnings=warnings)
