"""Team's weighted heuristic: P = 0.30F + 0.25C + 0.25D + 0.20R."""

WEIGHTS = {"functional": 0.30, "cost": 0.25, "dependency": 0.25, "rework": 0.20}


def priority_score(functional: int, cost: int, dependency: int, rework: int) -> float:
    values = {"functional": functional, "cost": cost,
              "dependency": dependency, "rework": rework}
    for name, value in values.items():
        if not 1 <= value <= 5:
            raise ValueError(f"{name} must be between 1 and 5")
    return round(sum(WEIGHTS[k] * v for k, v in values.items()), 2)
