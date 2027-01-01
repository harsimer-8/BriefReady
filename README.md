# BriefReady

AI-assisted requirements discovery and refinement for freelancers and small teams.

**Status:** Phase 1 skeleton. `/analyze` and `/refine` return fixed sample data. Gemini is not connected yet.

## Run the backend
```bash
cd backend
python -m venv .venv
source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python -m pytest
uvicorn app.main:app --reload
```
API docs: http://localhost:8000/docs

## Run the frontend
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173. Needs Node 20.19+ or 22.12+.

## API
| Method | Path | Body |
| --- | --- | --- |
| GET | `/api/health` | none |
| POST | `/api/brief/analyze` | `{ "project_request": "..." }` |
| POST | `/api/brief/refine` | `{ "previous_brief": <analysis>, "new_notes": "..." }` |
| POST | `/api/brief/insights` | `{ "analysis": <analysis>, "changes": [...], "new_notes": "..." }` |

The response shapes are in `backend/app/schemas.py`.

Example responses: `docs/api-examples.json` (built from hand-written test data, not live AI output).

### Models (`backend/app/schemas.py`)
| Model | Fields |
| --- | --- |
| `RefineResponse` | `changes`, `updated_analysis`, `warnings` |
| `InsightsRequest` | `analysis`, `changes` (optional), `new_notes` (required with changes) |
| `InsightsResponse` | `impacts`, `stress_tests`, `risks`, `warnings` |
| `Impact` | `id`, `requirement_id`, `affected_component`, `explanation`, `level`, `reasoning`, `basis`, `evidence` |
| `StressScenario` | `id`, `description`, `requirement_ids`, `what_could_go_wrong`, `clarify_or_test`, `severity` |
| `Risk` | `id`, `category`, `description`, `requirement_ids`, `explanation`, `evidence`, `consequence`, `severity`, `recommended_action` |

### How refinement works
Gemini proposes changes; Python applies them. A change is discarded if its quote is not in the new notes.
- **new:** added as confirmed (unclear if vague).
- **modified:** updates that requirement.
- **pending:** noted, never confirmed.
- **conflicting** (including removals): the old requirement is kept and the conflict is noted for a person to resolve.

Deliverables are kept as they were, plus new confirmed items. If any change is discarded, the summary, questions and gap lists are not updated.

### Impacts, stress tests and risks
`/insights` makes one Gemini call, and a failure returns an error without touching the brief.
- **Impacts** cover only new or modified requirements. All are potential impacts needing review. `client_stated` means the quoted words exist in the client's text, not that the inference is proven.
- **Stress tests** are AI-generated developer scenarios, never requirements or deliverables.
- **Risks** are `confirmed_scope_change`, `potential_scope_expansion` or `inferred_risk`. Every conflict is listed.

Items with unknown requirement ids, or with amounts and durations the client never gave, are dropped and counted in `warnings`. This filter is pattern-based and will not catch every estimate.

### Limitations
The server stores nothing, so it trusts the evidence in the brief you send back. Relevance and severity are the model's judgement.

## Tests
```bash
cd backend
pip install -r requirements.txt
python -m pytest
```
Gemini is mocked, so no API key is needed.

## AI assistance disclosure
The initial project skeleton was generated with Claude (Anthropic).
