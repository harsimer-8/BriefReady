"""Checks the model's draft in Python: evidence, ids and priority scores."""
import re

from app.schemas import (Analysis, Brief, Change, Question, RefineResponse,
                         Requirement)
from app.services.gemini import (Draft, DraftChanges, DraftQuestion,
                                 Edit)
from app.services.prioritizer import priority_score


def _normalise(text: str) -> str:
    return " ".join(text.split()).casefold()


def _score_questions(drafts: list[DraftQuestion],
                     id_map: dict[str, str]) -> list[Question]:
    """Priority is always calculated here, never taken from the model."""
    scored = sorted(
        ((priority_score(**q.factors.model_dump()), q) for q in drafts),
        key=lambda pair: pair[0], reverse=True,
    )
    return [
        Question(id=f"q{number}", text=q.text, reason=q.reason,
                 requirement_id=id_map.get(q.requirement_id),
                 factors=q.factors, priority_score=score)
        for number, (score, q) in enumerate(scored, start=1)
    ]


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

    questions = _score_questions(draft.questions, id_map)

    return Analysis(
        requirements=requirements,
        ambiguities=draft.ambiguities,
        missing_information=draft.missing_information,
        suggestions=draft.suggestions,
        questions=questions,
        brief=draft.brief,
    )


def _add_note(requirement: Requirement, text: str) -> None:
    requirement.note = f"{requirement.note} {text}" if requirement.note else text


NEGATION = re.compile(r"\b(no|not|never|without|remove|drop|cancel)\b|n't\b", re.IGNORECASE)


def _change_type(item, known: dict[str, Requirement]) -> str:
    """Only a confirmed requirement can be contradicted. Removals always need a person."""
    if item.removes:
        return "conflicting"
    target = known.get(item.requirement_id)
    if target and item.type in ("modified", "conflicting"):
        if target.status == "confirmed" and item.vague:
            return "pending"  # unsure: keep the confirmed decision
        if item.replaces:
            return "modified"  # the client clearly changed their mind
    if (item.type == "conflicting" and target and target.status != "confirmed"
            and not NEGATION.search(item.evidence)):
        return "modified"
    return item.type


def _join_evidence(old: str | None, new: str) -> str:
    """Keeps the earlier quote next to the new one."""
    if not old or _normalise(new) in _normalise(old):
        return old or new
    return f"{old} | {new}"


def _edit_summary(summary: str, edits: list[Edit]) -> str:
    """Only touches sentences named in an edit. Everything else stays."""
    for edit in edits:
        new = edit.new.strip()
        if not new or new in summary:
            continue
        if edit.old and edit.old in summary:
            summary = summary.replace(edit.old, new, 1)
        else:
            summary = f"{summary} {new}"
    return summary


def _edit_deliverables(previous: list[str], appended: list[str],
                       edits: list[Edit]) -> list[str]:
    """Renames or adds, never removes. Without edits, keeps the items Python added."""
    edits = [e for e in edits if e.new.strip()]
    if not edits:
        return appended
    renames = {e.old: e.new.strip() for e in edits if e.old in previous}
    added = [e.new.strip() for e in edits if e.old not in previous]
    return list(dict.fromkeys([renames.get(d, d) for d in previous] + added))


def build_refinement(draft: DraftChanges, previous: Analysis,
                     new_notes: str) -> RefineResponse:
    """Applies grounded changes in Python. The model never rewrites requirements."""
    notes = _normalise(new_notes)
    # A change the notes do not support is never shown or applied.
    grounded = [c for c in draft.changes
                if c.evidence.strip() and _normalise(c.evidence) in notes]
    discarded = len(draft.changes) - len(grounded)

    requirements = [r.model_copy() for r in previous.requirements]
    known = {r.id: r for r in requirements}
    id_map = {rid: rid for rid in known}
    # A requirement with any contradiction is left as it was until a person decides.
    disputed = {c.requirement_id for c in grounded
                if c.requirement_id in known and _change_type(c, known) == "conflicting"}
    original = {r.id: r.model_copy() for r in previous.requirements}
    deliverables = list(previous.brief.deliverables)
    conflicts: list[str] = []
    changes: list[Change] = []
    number = 0

    for item in grounded:
        kind = _change_type(item, original)
        old = None if kind == "new" else known.get(item.requirement_id)
        if old is None and kind in ("modified", "conflicting"):
            kind = "pending"  # cannot tell what it changes, so a person decides

        before = None
        if old:
            before = f"{old.name} ({old.status})"
            if old.evidence:
                before += f': "{old.evidence}"'

        if old is None:
            number += 1
            while f"r{number}" in known:
                number += 1
            old = Requirement(
                id=f"r{number}", name=item.after, evidence=item.evidence,
                status="confirmed" if kind == "new" and not item.vague else "unclear")
            requirements.append(old)
            known[old.id] = old
            if item.requirement_id:
                id_map[item.requirement_id] = old.id
            if old.status == "confirmed":
                deliverables.append(item.after)
        elif kind == "conflicting":
            text = f'Unresolved conflict: {item.after} (client notes: "{item.evidence}")'
            _add_note(old, text)
            conflicts.append(f"{old.name}: {text}")
        elif kind == "modified" and old.id not in disputed:
            if original.get(old.id, old).status == "confirmed" and not item.replaces:
                _add_note(old, f"Added: {item.after}")  # extra detail, same decision
            else:
                old.name, old.note = item.after, None
                old.status = "unclear" if item.vague else "confirmed"
            old.evidence = _join_evidence(old.evidence, item.evidence)
        else:
            _add_note(old, f'Pending: {item.after} (client notes: "{item.evidence}")')

        changes.append(Change(id=f"c{len(changes) + 1}", type=kind, requirement_id=old.id,
                              before=before, after=item.after, evidence=item.evidence))

    updated = previous.model_copy(deep=True)
    warnings: list[str] = []
    if discarded:
        warnings.append(
            f"{discarded} suggested change(s) had no matching phrase in the notes and were "
            "discarded. Summary, questions and gap lists were left as before.")
    if changes:
        updated.requirements = requirements
        updated.brief = Brief(title=previous.brief.title, summary=previous.brief.summary,
                              deliverables=deliverables)
        if not discarded:
            updated.brief.summary = _edit_summary(previous.brief.summary,
                                                  draft.summary_edits)
            if any(c.type in ("new", "modified") for c in changes):
                updated.brief.deliverables = _edit_deliverables(
                    previous.brief.deliverables, deliverables, draft.deliverable_edits)
            updated.ambiguities = list(draft.ambiguities)
            updated.missing_information = draft.missing_information
            updated.suggestions = draft.suggestions
            updated.questions = _score_questions(draft.questions, id_map)
        else:
            updated.questions = previous.questions
        updated.ambiguities = updated.ambiguities + [
            c for c in conflicts if c not in updated.ambiguities]

    return RefineResponse(changes=changes, updated_analysis=updated, warnings=warnings)
