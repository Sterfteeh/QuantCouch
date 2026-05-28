# QuantCoach Deployment Guide

## 1. Deployment Targets

- Frontend: Vercel.
- Backend: Render, Railway, or Fly.io.

This guide documents deployment readiness. No production deployment has been performed in this round.

## 2. Frontend Deployment - Vercel

1. Push the repository to GitHub.
2. Create a new Vercel project from the repository.
3. Set root directory to:

```text
quantcoach/frontend
```

4. Build command:

```text
npm run build
```

5. Output is handled by Next.js.
6. Add environment variable:

```env
NEXT_PUBLIC_API_BASE_URL=https://your-backend-domain
```

## 3. Backend Deployment - Render / Railway / Fly.io

Backend root:

```text
quantcoach/backend
```

Install command:

```text
pip install -r requirements.txt
```

Start command:

```text
python -m uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

If the provider does not expose `$PORT`, configure the provider-specific port variable.

## 4. Environment Variables

Frontend:

```env
NEXT_PUBLIC_API_BASE_URL=https://your-backend-domain
```

Backend:

```env
APP_ENV=production
CORS_ORIGINS=https://your-frontend-domain
OPENAI_API_KEY=
COACH_LLM_PROVIDER=none
COACH_LLM_MODEL=gpt-4.1-mini
```

## 5. OpenAI Key

Local fallback does not require an OpenAI key. If `OPENAI_API_KEY` is empty or `COACH_LLM_PROVIDER=none`, `/api/coach/explain` returns deterministic fallback explanations.

To enable OpenAI-assisted explanations:

```env
OPENAI_API_KEY=your_key
COACH_LLM_PROVIDER=openai
COACH_LLM_MODEL=gpt-4.1-mini
```

LLM output is still schema-validated and must not recalculate or alter numeric results.

## 6. CORS

After deployment, backend CORS must allow the frontend domain:

```env
CORS_ORIGINS=https://your-frontend-domain
```

For local development:

```env
CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

## 7. Secrets

Do not commit `.env` files. Use platform secret management for API keys and deployment-specific URLs.

## 8. Persistence Limit

QuantCoach currently has no database. Training history is stored in browser localStorage:

```text
quantcoach_training_history_v1
```

This means deployed users will keep progress only in their current browser and device.

## 9. Production Checklist

- `python -m pytest` passes in backend.
- `npm run build` passes in frontend.
- Backend `/api/health` returns 200.
- Frontend `NEXT_PUBLIC_API_BASE_URL` points to deployed backend.
- Backend `CORS_ORIGINS` includes deployed frontend.
- `.env` is not committed.
- Safety disclaimer is visible in Lab pages.
