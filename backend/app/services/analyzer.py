"""Checks the model's draft in Python: evidence, ids and priority scores."""
from app.schemas import Analysis, Question, Requirement
from app.services.gemini import Draft
from app.services.prioritizer import priority_score


def _normalise(text: str) -> str:
    return " ".join(text.split()).casefold()


def build_analysis(draft: Draft, project_request: str) -> Analysis:
    source = _normalise(project_request)
    requirements: list[Requirement] = []
    id_map: dict[str, str] = {}

    for number, item in enumerate(draft.requirements, start=1):
        new_id = f"r{number}"
        id_map[item.id] = new_id
        status, evidence, note = item.status, item.evidence, item.note

        found = bool(evidence and evidence.strip()) and _normalise(evidence) in source
        if status == "missing" or not found:
            evidence = None
        if status == "confirmed" and not found:
            status = "unclear"
            note = "No matching phrase in the request. Please verify."

        requirements.append(Requirement(id=new_id, name=item.name, status=status,
                                        evidence=evidence, note=note))

    scored = sorted(
        ((priority_score(**q.factors.model_dump()), q) for q in draft.questions),
        key=lambda pair: pair[0], reverse=True,
    )
    questions = [
        Question(id=f"q{number}", text=q.text, reason=q.reason,
                 requirement_id=id_map.get(q.requirement_id),
                 factors=q.factors, priority_score=score)
        for number, (score, q) in enumerate(scored, start=1)
    ]

    return Analysis(
        requirements=requirements,
        ambiguities=draft.ambiguities,
        missing_information=draft.missing_information,
        suggestions=draft.suggestions,
        questions=questions,
        brief=draft.brief,
    )
