from app.services.insights import build_insights
from helpers import insights_draft, insights_request


def build():
    request = insights_request()
    return request, build_insights(insights_draft(), request)


def test_impacts_need_valid_ids_and_real_quotes():
    _, result = build()
    assert [i.requirement_id for i in result.impacts] == ["r2"]
    assert result.impacts[0].basis == "ai_inferred" and result.impacts[0].evidence is None


def test_scenarios_stay_separate_from_requirements():
    request, result = build()
    before = request.analysis.model_dump()
    assert len(result.stress_tests) == 1
    assert request.analysis.model_dump() == before
    assert result.stress_tests[0].description not in request.analysis.brief.deliverables


def test_risk_categories_and_estimates():
    _, result = build()
    assert [r.category for r in result.risks[:2]] == [
        "confirmed_scope_change", "potential_scope_expansion"]
    assert not any("3 weeks" in r.consequence for r in result.risks)
    assert any(r.requirement_ids == ["r1"] for r in result.risks)  # the conflict
    assert result.warnings
