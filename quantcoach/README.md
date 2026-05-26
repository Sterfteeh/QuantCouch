# QuantCoach

QuantCoach is a learning-oriented quant training Agent workspace for students preparing for quant research, quant development, financial engineering, and data science internships.

The MVP is intentionally simple: the backend uses a deterministic rule engine, and the frontend renders structured training workflows. There is no real LLM, database, login, payment, CSV ingestion, voice input, or backtest engine yet.

## Current Status

- Backend FastAPI service is implemented.
- `GET /api/health` and `POST /api/analyze` are available.
- Frontend Next.js App Router MVP is implemented.
- The home page lets users submit a quant task.
- The workspace calls the backend and renders chat, learning steps, React Flow mindmap, parameters, risks, knowledge points, interview follow-ups, and a study summary.
- `/interview` is now an independent Interview Defense Mode page with question generation, filters, answer practice, mock scoring, missing points, and improved answers.
- `/progress` is still a placeholder route.

## Backend Quick Start

```powershell
cd C:\Users\23027\Documents\quantcouch\quantcoach\backend
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Backend base URL:

```text
http://127.0.0.1:8000
```

## Frontend Quick Start

```powershell
cd C:\Users\23027\Documents\quantcouch\quantcoach\frontend
npm install
npm run dev -- --hostname 127.0.0.1 --port 3000
```

Frontend URL:

```text
http://127.0.0.1:3000
```

Frontend environment variable:

```env
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000
```

If the variable is missing, the frontend defaults to `http://127.0.0.1:8000`.

## Tests And Build

Backend:

```powershell
cd C:\Users\23027\Documents\quantcouch\quantcoach\backend
python -m pytest
```

Frontend:

```powershell
cd C:\Users\23027\Documents\quantcouch\quantcoach\frontend
npm run build
```

## Current Product Flow

Workspace:

1. Open `http://127.0.0.1:3000`.
2. Enter a quant written-test or interview problem.
3. Click `Start Training`.
4. The app navigates to `/workspace?prompt=...`.
5. The workspace calls `POST /api/analyze`.
6. The page renders the structured training board.

Interview:

1. Open `http://127.0.0.1:3000/interview`.
2. Enter a quant project or choose an example prompt.
3. Click `Generate Interview Questions`.
4. Filter questions by difficulty and inferred category.
5. Practice one answer.
6. Click `Score My Answer`.
7. Review score, covered points, missing points, feedback, and improved answer.

## Current Limits

- No real LLM integration.
- No real semantic answer scoring.
- No real backtest engine.
- No CSV upload or data profiling.
- No user login, database, or persistent learning profile.
- No voice input or speech recognition.
- Fallback sample data appears if the backend is unavailable.
