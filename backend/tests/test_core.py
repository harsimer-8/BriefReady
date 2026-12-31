import pytest

from app.services.mock import sample_analysis
from app.services.prioritizer import priority_score


def test_score_uses_weights():
    assert priority_score(5, 1, 1, 1) == 2.2
    assert priority_score(5, 5, 5, 5) == 5.0


def test_score_rejects_out_of_range():
    with pytest.raises(ValueError):
        priority_score(0, 1, 1, 1)


def test_sample_evidence_is_in_the_request():
    text = ("Build a modern website for my bakery with online ordering "
            "and booking. I need it ASAP.")
    for requirement in sample_analysis().requirements:
        if requirement.evidence:
            assert requirement.evidence in text
