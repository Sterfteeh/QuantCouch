# QuantCoach

QuantCoach is a training-first quant learning agent for internship preparation.

中文定位：面向量化实习求职者的训练型 Agent 工作台，帮助用户从题目理解、数据审计、因子评价、回测验证到面试答辩，系统掌握量化研究流程。

This project is not a normal code generator and not a pure chatbot. It combines structured learning, small but real quant calculations, risk education, Coach explanations, interview practice, and local progress tracking.

## Screenshots

Screenshots are planned under:

```text
docs/screenshots/
```

Suggested capture list:

- `homepage.png`
- `workspace.png`
- `factor-lab.png`
- `progress.png`

## Core Modules

- Home `/`: product positioning, prompt entry, Guided Demo path.
- Workspace `/workspace`: problem breakdown, learning steps, parameters, risks, mindmap, interview follow-ups.
- Data Audit `/data-audit`: browser-local CSV field audit and leakage warnings.
- Factor Lab `/factor-lab`: minimal momentum factor IC / Rank IC experiment.
- Backtest Lab `/backtest-lab`: quantile group return and top-bottom spread demo.
- Sensitivity Lab `/sensitivity-lab`: parameter sensitivity and cost sensitivity scan.
- OOS Lab `/oos-lab`: train/test out-of-sample validation demo.
- Interview `/interview`: generated questions, answer practice, mock scoring, missing points.
- Progress `/progress`: localStorage learning history and weak-area dashboard.
- Coach Explain `/api/coach/explain`: explanation-only Coach layer for existing lab results.

## Tech Stack

Frontend:

- Next.js App Router
- TypeScript
- Tailwind CSS
- React Flow
- papaparse
- lucide-react

Backend:

- Python
- FastAPI
- Pydantic
- pandas
- scipy
- pytest
- uvicorn

Storage:

- Browser localStorage key: `quantcoach_training_history_v1`

## Local Quick Start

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

Open:

```text
http://127.0.0.1:3000
```

## Environment Variables

Frontend:

```env
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000
```

Backend:

```env
APP_ENV=development
CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
OPENAI_API_KEY=
COACH_LLM_PROVIDER=none
COACH_LLM_MODEL=gpt-4.1-mini
```

Coach Explain uses fallback templates when `OPENAI_API_KEY` is empty or `COACH_LLM_PROVIDER=none`.

## Deployment Quick Start

Frontend can deploy to Vercel:

```text
Root Directory: quantcoach/frontend
Build Command: npm run build
Environment: NEXT_PUBLIC_API_BASE_URL=https://your-backend-domain.com
```

Backend can deploy to Render, Railway, or Fly.io:

```text
Root Directory: quantcoach/backend
Install Command: pip install -r requirements.txt
Start Command: uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

If the deployment repository root is `quantcoach`, use `frontend` and `backend` as root directories instead.

Backend also includes:

```text
backend/start.sh
backend/Procfile
render.yaml
```

Production backend environment variables:

```env
APP_ENV=production
CORS_ORIGINS=https://your-frontend-domain.com
OPENAI_API_KEY=
COACH_LLM_PROVIDER=none
COACH_LLM_MODEL=gpt-4.1-mini
```

Health check after deployment:

```text
https://your-backend-domain.com/api/health
```

Expected response:

```json
{
  "status": "ok",
  "service": "quantcoach-backend"
}
```

Deployment docs:

```text
docs/DEPLOYMENT_GUIDE.md
docs/DEPLOYMENT_CHECKLIST.md
```

## API List

- `GET /api/health`
- `POST /api/analyze`
- `POST /api/factor-lab/analyze`
- `POST /api/backtest-lab/analyze`
- `POST /api/sensitivity-lab/analyze`
- `POST /api/oos-lab/analyze`
- `POST /api/coach/explain`

Full contract:

```text
docs/API_CONTRACT.md
```

## Demo Flow

Recommended path:

1. Open the homepage and explain the training-first positioning.
2. Click `Guided Demo` to enter `/data-audit?demo=1`.
3. Review CSV fields, leakage risks, and recommended next step.
4. Run Factor Lab with `factor_lab_sample.csv`.
5. Run Backtest Lab with `backtest_lab_sample.csv`.
6. Run Sensitivity Lab with `backtest_lab_sample.csv`.
7. Run OOS Lab with `oos_lab_sample.csv`.
8. Click `Explain this result` on a lab result.
9. Practice one answer in Interview Defense Mode.
10. Open Progress Dashboard to review training history.

Detailed guide:

```text
docs/DEMO_GUIDE.md
docs/INTERVIEW_TALK_TRACK.md
docs/PORTFOLIO_SUMMARY.md
docs/DEPLOYMENT_GUIDE.md
docs/DEPLOYMENT_CHECKLIST.md
```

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

## Current Limits

- No real trading system.
- No live trading API.
- No stock recommendations.
- No database or login.
- Training history is localStorage only.
- Coach Explain defaults to fallback templates unless OpenAI is configured.
- Lab results are teaching demos, not production backtests.
- Sample CSVs are small and not statistically meaningful.

## Roadmap

1. Deploy frontend and backend.
2. Add screenshots and a short demo video.
3. Add LLM semantic scoring for interview answers.
4. Add backend data audit with full-file profiling.
5. Add rolling-window validation and richer backtest diagnostics.
6. Add database-backed learning history and user accounts.

## Safety Disclaimer

QuantCoach is for education, interview preparation, and portfolio demonstration only. It is not investment advice, not a trading system, and does not guarantee future performance.

本项目仅用于量化学习、面试训练和作品集展示，不构成投资建议，不是实盘交易系统，也不保证未来表现。
