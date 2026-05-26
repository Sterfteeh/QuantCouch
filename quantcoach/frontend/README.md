# QuantCoach Frontend

Next.js App Router frontend for the QuantCoach MVP.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- React Flow via `@xyflow/react`
- `lucide-react` icons

## Environment

Create `.env.local` if you want to override the backend URL:

```env
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000
```

Default backend URL when the variable is missing:

```text
http://127.0.0.1:8000
```

## Run

```powershell
cd C:\Users\23027\Documents\quantcouch\quantcoach\frontend
npm install
npm run dev -- --hostname 127.0.0.1 --port 3000
```

Open:

```text
http://127.0.0.1:3000
```

## Build

```powershell
npm run build
```

## Pages

- `/`: home page with product intro, prompt input, and feature cards.
- `/workspace`: training workspace. Reads `prompt` from the URL and calls the backend automatically.
- `/interview`: Interview Defense Mode with question generation, difficulty/category filters, answer practice, mock scoring, missing points, and improved answers.
- `/progress`: placeholder route for future learning progress.

## Interview Scoring

`/interview` uses `frontend/lib/interviewScoring.ts`.

Formula:

```text
totalScore = 0.5 * coverageScore + 0.25 * clarityScore + 0.25 * riskAwarenessScore
```

Rules:

- `coverageScore`: expected answer point keyword coverage.
- `clarityScore`: answer length and logical connector check.
- `riskAwarenessScore`: risk keyword coverage such as overfitting, sample outside, slippage, cost, drawdown, leakage, and stability.

This is transparent mock scoring only. It is not LLM semantic scoring.

## Fallback Behavior

If `POST /api/analyze` fails, `/workspace` and `/interview` show a warning and render clearly marked fallback sample data.

## Current Limits

- No real LLM.
- No real semantic answer grading.
- No real backtest charts.
- No CSV upload.
- No user persistence.
- No speech or voice input.
