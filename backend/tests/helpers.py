"""Hand-written model outputs, so tests need no API key."""
from app.schemas import Analysis, InsightsRequest
from app.services.analyzer import build_analysis
from app.services.gemini import Draft, DraftChanges, DraftInsights

REQUEST = "Build a website for my bakery with online ordering. I need it ASAP."
NOTES = ("Customers should pay online. No online ordering on Sundays. "
         "Maybe loyalty points. Also add a gallery.")
FACTORS = {"functional": 5, "cost": 4, "dependency": 5, "rework": 4}


def previous() -> Analysis:
    return build_analysis(Draft(
        requirements=[
            {"id": "a", "name": "Online ordering", "status": "confirmed",
             "evidence": "online ordering"},
            {"id": "b", "name": "Payment", "status": "missing"},
        ],
        ambiguities=["ASAP has no date."], missing_information=["Payment"], suggestions=[],
        questions=[{"text": "How will customers pay?", "reason": "Checkout",
                    "requirement_id": "b", "factors": FACTORS}],
        brief={"title": "Bakery", "summary": "Website with ordering.",
               "deliverables": ["Website", "Online ordering"]},
    ), REQUEST)


def change(kind, rid, after, evidence, **extra):
    return {"type": kind, "requirement_id": rid, "after": after,
            "evidence": evidence, **extra}


def changes_draft(changes) -> DraftChanges:
    return DraftChanges(
        changes=changes, summary_edits=[{"new": "Updated summary."}], ambiguities=[],
        missing_information=[], suggestions=[],
        questions=[{"text": "Which gallery photos?", "reason": "Content",
                    "requirement_id": "new1", "factors": FACTORS}])


ALL_CHANGES = [
    change("modified", "r2", "Online payment", "pay online"),
    change("conflicting", "r1", "No ordering on Sundays", "No online ordering on Sundays"),
    change("pending", None, "Loyalty points", "Maybe loyalty points"),
    change("new", "new1", "Photo gallery", "add a gallery"),
]


def insights_request() -> InsightsRequest:
    from app.services.analyzer import build_refinement
    result = build_refinement(changes_draft(ALL_CHANGES), previous(), NOTES)
    return InsightsRequest(analysis=result.updated_analysis, changes=result.changes,
                           new_notes=NOTES)


def insights_draft() -> DraftInsights:
    impact = {"affected_component": "Refund handling", "explanation": "Paid orders can be cancelled.",
              "level": "high", "reasoning": "Online payment was added.",
              "basis": "client_stated", "evidence": "handle refunds"}
    scenario = {"description": "Payment succeeds but no order is created.",
                "what_could_go_wrong": "Customer is charged with no order.",
                "clarify_or_test": "Test a failure after payment.", "severity": "high"}
    risk = {"category": "confirmed_scope_change", "description": "A gallery was added.",
            "explanation": "New request.", "consequence": "More content is needed.",
            "severity": "low", "recommended_action": "Confirm the photos."}
    return DraftInsights(
        impacts=[{**impact, "requirement_id": "r2"}, {**impact, "requirement_id": "r99"}],
        stress_tests=[{**scenario, "requirement_ids": ["r1", "r2"]},
                      {**scenario, "requirement_ids": ["r99"]}],
        risks=[{**risk, "requirement_ids": ["r4"]},
               {**risk, "requirement_ids": ["r2"]},
               {**risk, "requirement_ids": ["r4"], "consequence": "Adds 3 weeks."}])
