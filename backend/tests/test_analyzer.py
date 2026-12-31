from app.services.analyzer import build_analysis, build_changes
from app.services.gemini import Draft, DraftChanges

TEXT = "I need online ordering ASAP."


def make_draft(evidence):
    factors = {"functional": 1, "cost": 1, "dependency": 1, "rework": 1}
    high = {k: 5 for k in factors}
    return Draft(
        requirements=[{"id": "x", "name": "Ordering", "status": "confirmed",
                       "evidence": evidence}],
        ambiguities=[], missing_information=[], suggestions=[],
        questions=[{"text": "low", "reason": "a", "factors": factors},
                   {"text": "high", "reason": "b", "factors": high,
                    "requirement_id": "x"}],
        brief={"title": "t", "summary": "s", "deliverables": []},
    )


def test_real_evidence_stays_confirmed():
    result = build_analysis(make_draft("Online  Ordering"), TEXT)
    assert result.requirements[0].status == "confirmed"


def test_invented_or_blank_evidence_is_downgraded():
    for evidence in ("card payments", "  ", None):
        requirement = build_analysis(make_draft(evidence), TEXT).requirements[0]
        assert requirement.status == "unclear"
        assert requirement.evidence is None


def test_questions_are_sorted_and_linked():
    questions = build_analysis(make_draft("online ordering"), TEXT).questions
    assert [q.text for q in questions] == ["high", "low"]
    assert questions[0].requirement_id == "r1"


def test_changes_are_grounded_and_linked():
    previous = build_analysis(make_draft("online ordering"), TEXT)
    notes = "No online ordering after all. Maybe loyalty points."
    draft = DraftChanges(changes=[
        {"type": "conflicting", "requirement_id": "r1", "after": "No ordering",
         "evidence": "No online ordering"},
        {"type": "modified", "requirement_id": "r99", "after": "Points",
         "evidence": "loyalty points"},
        {"type": "new", "after": "Invented", "evidence": "gift cards"},
    ])
    changes = build_changes(draft, previous, notes)
    assert [c.type for c in changes] == ["conflicting", "pending"]
    assert changes[0].before == "Ordering: online ordering"
    assert changes[1].requirement_id is None
