# QuantCoach Deployment Guide

This guide prepares QuantCoach for deployment without actually deploying it. Do not connect production accounts or publish services until the repository owner explicitly authorizes that step.

## 1. Local Development

Backend:

```powershell
cd C:\Users\23027\Documents\quantcouch\quantcoach\backend
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Frontend:

```powershell
cd C:\Users\23027\Documents\quantcouch\quantcoach\frontend
npm install
npm run dev -- --hostname 127.0.0.1 --port 3000
```

Local URLs:

```text
Backend:  http://127.0.0.1:8000
Frontend: http://127.0.0.1:3000
```

## 2. Backend Deployment

Backend root directory:

```text
backend
```

If deploying from the outer `quantcouch` repository, use:

```text
quantcoach/backend
```

Install command:

```text
pip install -r requirements.txt
```

Production start command:

```text
uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

Linux start script:

```text
bash start.sh
```

`backend/start.sh` uses:

```bash
uvicorn app.main:app --host 0.0.0.0 --port "${PORT:-8000}"
```

Windows local testing can continue to use:

```powershell
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

## 3. Render Deployment

Blueprint file:

```text
render.yaml
```

It assumes the deployment repository root is `quantcoach` and sets:

```yaml
rootDir: backend
buildCommand: pip install -r requirements.txt
startCommand: uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

If the deployment repository root is the outer `quantcouch` directory, configure Render manually with:

```text
Root Directory: quantcoach/backend
Build Command: pip install -r requirements.txt
Start Command: uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

Set environment variables in Render:

```env
APP_ENV=production
CORS_ORIGINS=https://your-vercel-frontend-domain
OPENAI_API_KEY=
COACH_LLM_PROVIDER=none
COACH_LLM_MODEL=gpt-4.1-mini
```

## 4. Railway Deployment

Railway can use:

```text
backend/Procfile
```

Procfile command:

```text
web: uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

Manual Railway settings:

```text
Root Directory: backend
Install Command: pip install -r requirements.txt
Start Command: uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

If deploying from the outer `quantcouch` repository, set root directory to `quantcoach/backend`.

## 5. Fly.io Deployment

No Fly-specific config is committed in this round. Use the same backend start command:

```text
uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

Set the same backend environment variables listed above.

## 6. Frontend Deployment - Vercel

Frontend root directory:

```text
frontend
```

If deploying from the outer `quantcouch` repository, use:

```text
quantcoach/frontend
```

Build command:

```text
npm run build
```

Vercel output settings can use the default Next.js behavior.

Production environment variable:

```env
NEXT_PUBLIC_API_BASE_URL=https://your-backend-domain.com
```

Local `.env.example` remains:

```env
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000
```

## 7. Environment Variables

Frontend:

```env
NEXT_PUBLIC_API_BASE_URL=https://your-backend-domain.com
```

Backend:

```env
APP_ENV=production
CORS_ORIGINS=https://your-frontend-domain.com
OPENAI_API_KEY=
COACH_LLM_PROVIDER=none
COACH_LLM_MODEL=gpt-4.1-mini
```

Fallback Coach Explain does not require an OpenAI key. To enable OpenAI-assisted explanations later:

```env
OPENAI_API_KEY=your_key
COACH_LLM_PROVIDER=openai
COACH_LLM_MODEL=gpt-4.1-mini
```

## 8. CORS Setup

Backend CORS is read from `CORS_ORIGINS` in `backend/app/main.py`.

Rules:

- Origins are comma-separated.
- Local default is `http://localhost:3000,http://127.0.0.1:3000`.
- Production should be the exact Vercel frontend domain.

Example:

```env
CORS_ORIGINS=https://quantcoach.vercel.app
```

For multiple frontend preview domains:

```env
CORS_ORIGINS=https://quantcoach.vercel.app,https://quantcoach-git-main-yourname.vercel.app
```

## 9. Smoke Test After Deployment

Backend health check:

```text
GET https://your-backend-domain.com/api/health
```

Expected response:

```json
{
  "status": "ok",
  "service": "quantcoach-backend"
}
```

Frontend checks:

1. Open the deployed homepage.
2. Click `Guided Demo`.
3. Run a Workspace analysis.
4. Run Factor Lab sample.
5. Run Backtest Lab sample.
6. Run Sensitivity Lab sample.
7. Run OOS Lab sample.
8. Click `Explain this result`.
9. Open Progress and confirm local records.

## 10. Troubleshooting

- Frontend cannot reach backend: check `NEXT_PUBLIC_API_BASE_URL`.
- Browser CORS error: check backend `CORS_ORIGINS` includes the exact frontend domain.
- Backend starts locally but not on platform: check the platform-provided `$PORT` and start command.
- Coach Explain returns fallback: this is expected when `COACH_LLM_PROVIDER=none` or no OpenAI key is configured.
- Progress appears empty: training history is localStorage only and browser-specific.
- `.env` accidentally appears in git status: do not commit it; keep secrets in platform environment settings.
