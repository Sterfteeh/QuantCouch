# QuantCoach Deployment Checklist

## 1. GitHub Repository

- Latest work is committed.
- Latest work is pushed.
- `.env` files are not committed.
- `node_modules/` is not committed.
- `.next/` is not committed.
- `.venv/` is not committed.
- `.runtime-logs/`, `__pycache__/`, `.pytest_cache/`, and `*.pyc` are not committed.

## 2. Backend Deployment

- `backend/requirements.txt` includes FastAPI, Uvicorn, Pydantic, pandas, scipy, python-multipart, httpx, pytest, and OpenAI.
- Start command is one of:

```text
uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

```text
bash start.sh
```

- `GET /api/health` returns 200 after deploy.
- `CORS_ORIGINS` is set to the deployed frontend domain.
- `OPENAI_API_KEY` is optional.
- `COACH_LLM_PROVIDER=none` is valid for fallback-only demos.
- `COACH_LLM_MODEL=gpt-4.1-mini` is configured when OpenAI is enabled.

## 3. Frontend Deployment

- Vercel root directory is `frontend` if the repository root is `quantcoach`.
- Vercel root directory is `quantcoach/frontend` if deploying from the outer `quantcouch` repository.
- `NEXT_PUBLIC_API_BASE_URL` is set to the deployed backend URL.
- `npm run build` passes locally.
- Homepage is accessible.
- Static pages compile:
  - `/`
  - `/workspace`
  - `/data-audit`
  - `/factor-lab`
  - `/backtest-lab`
  - `/sensitivity-lab`
  - `/oos-lab`
  - `/interview`
  - `/progress`

## 4. Integration Smoke Test

- `/workspace` calls `/api/analyze` successfully.
- `/factor-lab` can run sample CSV successfully.
- `/backtest-lab` can run sample CSV successfully.
- `/sensitivity-lab` can run sample CSV successfully.
- `/oos-lab` can run sample CSV successfully.
- `Explain this result` works with fallback Coach Explain.
- `/progress` shows local training records after at least one completed run.

## 5. Known Limits To Mention

- Training history is browser localStorage only.
- No login.
- No database.
- Coach Explain defaults to fallback unless OpenAI is configured.
- Labs are teaching demos, not production trading systems.
- QuantCoach does not provide investment advice.
