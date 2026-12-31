"""Fixed sample data so the frontend can integrate before Gemini is connected."""
from app.schemas import Analysis, Brief, Factors, Question, Requirement
from app.services.prioritizer import priority_score


def _question(qid: str, text: str, reason: str, rid: str, f: int, c: int, d: int, r: int) -> Question:
    return Question(
        id=qid, text=text, reason=reason, requirement_id=rid,
        factors=Factors(functional=f, cost=c, dependency=d, rework=r),
        priority_score=priority_score(f, c, d, r),
    )


def sample_analysis() -> Analysis:
    questions = [
        _question("q1", "What design style do you have in mind?",
                  "'Modern' can mean many things.", "r4", 2, 2, 2, 4),
        _question("q2", "How should customers pay for online orders?",
                  "Payment choice affects the ordering workflow.", "r6", 5, 4, 5, 4),
        _question("q3", "What is your required launch date?",
                  "'ASAP' is not a deadline.", "r5", 3, 4, 3, 3),
    ]
    return Analysis(
        requirements=[
            Requirement(id="r1", name="Bakery website", status="confirmed",
                        evidence="website for my bakery"),
            Requirement(id="r2", name="Online ordering", status="confirmed",
                        evidence="online ordering"),
            Requirement(id="r3", name="Booking", status="confirmed", evidence="booking"),
            Requirement(id="r4", name="Design style", status="unclear", evidence="modern"),
            Requirement(id="r5", name="Timeline", status="unclear", evidence="ASAP"),
            Requirement(id="r6", name="Payment method", status="missing"),
        ],
        ambiguities=["'Modern' is not a defined design style.", "'ASAP' gives no date."],
        missing_information=["Payment method", "Launch date"],
        suggestions=["Send an order confirmation to the customer."],
        questions=sorted(questions, key=lambda q: q.priority_score, reverse=True),
        brief=Brief(
            title="Bakery website",
            summary="Website for a bakery with online ordering and booking.",
            deliverables=["Website", "Online ordering", "Booking"],
        ),
    )
