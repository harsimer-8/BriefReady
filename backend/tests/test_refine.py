from app.services.analyzer import build_refinement
from app.services.gemini import Edit
from helpers import ALL_CHANGES, NOTES, change, changes_draft, previous


def refine(changes):
    result = build_refinement(changes_draft(changes), previous(), NOTES)
    return result, {r.id: r for r in result.updated_analysis.requirements}


def test_new_requirement_is_added_and_linked():
    result, reqs = refine([ALL_CHANGES[3]])
    assert reqs["r3"].name == "Photo gallery" and reqs["r3"].status == "confirmed"
    assert result.changes[0].requirement_id == "r3"
    assert result.updated_analysis.questions[0].requirement_id == "r3"
    assert result.updated_analysis.questions[0].priority_score == 4.55
    assert result.updated_analysis.brief.deliverables[-1] == "Photo gallery"
    assert reqs["r1"] == previous().requirements[0]


def test_modified_requirement_is_updated():
    _, reqs = refine([ALL_CHANGES[0]])
    assert (reqs["r2"].name, reqs["r2"].status, reqs["r2"].evidence) == (
        "Online payment", "confirmed", "pay online")


def test_vague_modification_stays_unclear():
    _, reqs = refine([change("modified", "r2", "Some payment", "pay online", vague=True)])
    assert reqs["r2"].status == "unclear"


def test_pending_is_never_confirmed():
    result, reqs = refine([ALL_CHANGES[2]])
    assert reqs["r3"].status == "unclear"
    assert "Loyalty points" not in result.updated_analysis.brief.deliverables


def test_conflict_preserves_confirmed_state():
    result, reqs = refine([
        ALL_CHANGES[1],
        change("modified", "r1", "Weekday ordering", "online ordering on Sundays")])
    assert (reqs["r1"].name, reqs["r1"].status, reqs["r1"].evidence) == (
        "Online ordering", "confirmed", "online ordering")
    assert "Unresolved conflict" in reqs["r1"].note
    assert result.updated_analysis.ambiguities


def test_removal_is_treated_as_conflict():
    result, reqs = refine([change("modified", "r1", "Remove ordering",
                                  "No online ordering", removes=True)])
    assert result.changes[0].type == "conflicting"
    assert reqs["r1"].name == "Online ordering"


def test_evidence_must_come_from_new_notes():
    result, _ = refine([change("new", "new1", "Gift cards", "gift cards")])
    assert result.changes == []
    assert result.updated_analysis == previous()
    assert result.warnings


def test_settling_an_unsettled_requirement_is_not_a_conflict():
    result, reqs = refine([change("conflicting", "r2", "Online payment", "pay online")])
    assert result.changes[0].type == "modified"
    assert reqs["r2"].status == "confirmed"


def test_added_detail_keeps_name_and_both_quotes():
    _, reqs = refine([change("modified", "r1", "Ordering payment", "pay online")])
    assert reqs["r1"].name == "Online ordering"
    assert reqs["r1"].evidence == "online ordering | pay online"


def test_clear_change_replaces_confirmed_decision():
    result, reqs = refine([change("conflicting", "r1", "Weekday ordering",
                                  "No online ordering on Sundays", replaces=True)])
    assert result.changes[0].type == "modified"
    assert reqs["r1"].name == "Weekday ordering"
    assert result.changes[0].before.startswith("Online ordering")


def test_unsure_change_keeps_confirmed_decision():
    result, reqs = refine([change("modified", "r1", "Phone ordering", "Maybe loyalty points",
                                  vague=True, replaces=True)])
    assert result.changes[0].type == "pending"
    assert (reqs["r1"].name, reqs["r1"].status) == ("Online ordering", "confirmed")


def test_summary_and_deliverables_keep_untouched_items():
    draft = changes_draft([ALL_CHANGES[0]])
    draft.deliverable_edits = [Edit(old="Website", new="Website with online payment")]
    brief = build_refinement(draft, previous(), NOTES).updated_analysis.brief
    assert brief.summary == "Website with ordering. Updated summary."
    assert brief.deliverables == ["Website with online payment", "Online ordering"]


def test_new_deliverables_are_not_listed_twice():
    draft = changes_draft([ALL_CHANGES[3]])
    draft.deliverable_edits = [Edit(new="Photo gallery page")]
    brief = build_refinement(draft, previous(), NOTES).updated_analysis.brief
    assert brief.deliverables == ["Website", "Online ordering", "Photo gallery page"]
