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
| POST | `/api/brief/refine` | `{ "previous_brief": <analyze response>, "new_notes": "..." }` |

The response shapes are in `backend/app/schemas.py`.

## AI assistance disclosure
The initial project skeleton was generated with Claude (Anthropic).
