# QuantCoach Development Log

## 2026-05-25 Round 1 - Backend API Contract MVP

### Goal

Create the initial backend structure for QuantCoach and stabilize the first mock Agent API contract.

### Completed

- Created `quantcoach/backend` FastAPI project structure.
- Implemented `GET /api/health`.
- Implemented `POST /api/analyze`.
- Added deterministic task-type detection for:
  - `factor_research`
  - `timing_backtest`
  - `ml_prediction`
  - `pair_trading`
  - `general_quant_training`
- Added structured templates for problem cards, knowledge points, learning steps, parameters, risks, mindmaps, interview questions, and study summaries.
- Added backend tests.
- Added backend README, API contract, and Codex report template.

### Verification

```powershell
cd quantcoach\backend
python -m pip install -r requirements.txt -i https://pypi.org/simple --trusted-host pypi.org --trusted-host files.pythonhosted.org
python -m pytest
```

Result:

```text
14 passed in 0.34s
```

HTTP smoke test:

```text
GET /api/health -> 200 OK, status=ok, service=quantcoach-backend
POST /api/analyze -> 200 OK, task_type=ml_prediction, learning_steps=4, mindmap_nodes=7, risks=3, interview_questions=3
```

Note: the first dependency install attempt used the machine's default PyPI mirror and failed with an SSL/proxy error. Retrying with the official PyPI index succeeded.

### Known Gaps

- No frontend yet.
- No OpenAI or other LLM integration.
- No CSV ingestion.
- No real backtest engine.
- No persistence or user progress database.

## 2026-05-25 Round 2 - Frontend MVP And Integration

### Goal

Build the frontend MVP on top of the existing backend without rewriting the backend or adding LLM, database, login, payment, CSV upload, or real backtest scope.

### Completed

- Created `quantcoach/frontend`.
- Implemented Next.js App Router pages:
  - `/`
  - `/workspace`
  - `/interview` placeholder
  - `/progress` placeholder
- Added TypeScript API types aligned with `backend/app/schemas.py`.
- Added `analyzeQuantTask(userInput, mode)` in `frontend/lib/api.ts`.
- Added fallback sample data in `frontend/lib/fallback.ts`.
- Implemented the workspace layout:
  - left chat panel
  - center learning timeline
  - right insight panel with React Flow mindmap, parameters, and risks
  - lower knowledge, interview, and summary panels
- Integrated React Flow with generated node positions when the backend has no `position` field.
- Added loading, error, and backend-unavailable fallback states.
- Updated root README, frontend README, and API contract.

### Verification

Backend:

```powershell
cd C:\Users\23027\Documents\quantcouch\quantcoach\backend
python -m pytest
```

Result:

```text
14 passed in 0.40s
```

Frontend:

```powershell
cd C:\Users\23027\Documents\quantcouch\quantcoach\frontend
npm install
npm run build
```

Result:

```text
Compiled successfully
Route / -> static
Route /workspace -> static
Route /interview -> static
Route /progress -> static
```

Local integration smoke test:

```powershell
cd C:\Users\23027\Documents\quantcouch\quantcoach\backend
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000

cd C:\Users\23027\Documents\quantcouch\quantcoach\frontend
npm run dev -- --hostname 127.0.0.1 --port 3000
```

Browser result:

```text
Opened http://127.0.0.1:3000
Clicked Start Training
Landed on /workspace?prompt=...
Backend API mode displayed
Training Dialogue found
Structured Training Flow found
Workflow Mind Map found
Key Parameters found
Risk Alerts found
Knowledge Breakdown found
Interview Follow-ups found
Study Summary found
BLOCKER risk found
lookback_window parameter found
Factor research interview question found
```

Screenshot:

```text
docs/round2-workspace-smoke.png
```

Note: the first `npm install` timed out after creating `node_modules` and `package-lock.json`; rerunning `npm install` completed successfully. `npm install` reported 5 dependency audit vulnerabilities from the npm dependency tree. No `npm audit fix --force` was run because that can introduce breaking dependency upgrades.

### Known Gaps

- No real LLM integration.
- No real CSV upload.
- No real backtest engine.
- No user database or persistent learning profile.
- Static frontend UI copy is mostly English to avoid Windows shell encoding corruption; backend-rendered training content still comes from the API response.

## 2026-05-25 Round 3 - Interview Defense Mode

### Goal

Turn `/interview` from a placeholder into an independent quant interview training page without changing the backend API contract and without adding LLM, database, login, speech, CSV upload, or real backtest scope.

### Completed

- Implemented `/interview` as Interview Defense Mode.
- Added prompt input and example prompts.
- Calls existing `POST /api/analyze` and renders returned `interview_questions`.
- Added backend-unavailable fallback sample data.
- Added question difficulty filtering:
  - `all`
  - `easy`
  - `medium`
  - `hard`
- Added frontend-derived category filtering:
  - `strategy_logic`
  - `risk_control`
  - `metrics`
  - `overfitting`
  - `data_validity`
- Added question cards with:
  - question
  - difficulty badge
  - inferred category badge
  - expected answer points
  - reference answer toggle
  - Practice Answer action
- Added answer practice panel with free-text answer input.
- Added transparent mock scoring:
  - total score
  - coverage score
  - clarity score
  - risk awareness score
  - covered points
  - missing points
  - feedback
  - improved answer

### Design Notes

Scoring formula:

```text
totalScore = 0.5 * coverageScore + 0.25 * clarityScore + 0.25 * riskAwarenessScore
```

Category inference is done only on the frontend. The backend `interview_questions` contract was not changed.

### Verification

Backend:

```powershell
cd C:\Users\23027\Documents\quantcouch\quantcoach\backend
python -m pytest
```

Result:

```text
14 passed in 0.36s
```

Frontend:

```powershell
cd C:\Users\23027\Documents\quantcouch\quantcoach\frontend
npm run build
```

Result:

```text
Compiled successfully
Route /interview -> static, 10.8 kB
```

Local browser smoke test:

```text
Opened http://127.0.0.1:3000/interview
Generated 3 interview questions from the factor research prompt
Filtered by difficulty=hard
Filtered by category=data_validity
Opened the reference answer
Selected Practice Answer
Entered a mock answer
Clicked Score My Answer
Observed Answer Score, Covered points, Missing points, Feedback, and Improved answer
Verified backend-unavailable fallback after API timeout
```

Fallback result:

```text
Backend unavailable warning displayed
Fallback badge displayed
Fallback interview question displayed
Practice Answer button displayed
No blank page
```

### Known Gaps

- Interview scoring is rule-template scoring, not LLM semantic scoring.
- No saved training records.
- No voice input or speech recognition.
- No database or user profile persistence.

## 2026-05-26 Round 4 - Local Training History And Progress Dashboard

### Goal

Upgrade QuantCoach from a single-session training tool into a frontend-only continuous training MVP by adding browser localStorage history and a real `/progress` learning profile page.

### Completed

- Added `frontend/lib/trainingHistory.ts`.
- Added localStorage key:

```text
quantcoach_training_history_v1
```

- Added `TrainingRecord` storage fields for workspace and interview sessions:
  - `id`
  - `createdAt`
  - `source`
  - `prompt`
  - `taskType`
  - `problemTitle`
  - `question`
  - `answer`
  - `totalScore`
  - `coverageScore`
  - `clarityScore`
  - `riskAwarenessScore`
  - `coveredPoints`
  - `missingPoints`
  - `knowledgePoints`
  - `risks`
  - `nextRecommendedTopic`
- Added `getTrainingHistory`, `saveTrainingRecord`, `clearTrainingHistory`, and `getTrainingStats`.
- `/interview` now saves a training record after `Score My Answer`.
- `/interview` shows `Saved to training history.` after a successful score save attempt.
- `/interview` now supports `/interview?prompt=...` and auto-generates questions for recommended prompt links.
- `/workspace` now saves a training record after a successful backend analyze call.
- Workspace save uses a 10-second duplicate guard for the same prompt and source.
- Replaced `/progress` placeholder with a real dashboard:
  - total sessions
  - interview sessions
  - workspace sessions
  - average score
  - Coverage / Clarity / Risk Awareness progress bars
  - weak areas
  - common missing points
  - common risks
  - recent sessions
  - recommended next prompts
  - clear local history button

### Design Notes

`TrainingStats` computes:

- Average interview score from records with `totalScore`.
- Average coverage, clarity, and risk-awareness scores from scored interview records.
- Frequent task types from `taskType`.
- Frequent missing points from `missingPoints`.
- Frequent risks from workspace `risks`.
- Weak areas using simple heuristic rules:
  - low coverage average
  - low risk-awareness average
  - repeated IC / Rank IC gaps
  - repeated overfitting / sample-out gaps
  - repeated slippage / transaction-cost gaps
  - low-scoring ML prediction sessions

Recommended prompts are generated from weak areas and score dimensions. If there is no history, the dashboard shows three default prompts.

### Verification

Backend:

```powershell
cd C:\Users\23027\Documents\quantcouch\quantcoach\backend
python -m pytest
```

Result:

```text
14 passed in 0.39s
```

Frontend:

```powershell
cd C:\Users\23027\Documents\quantcouch\quantcoach\frontend
npm run build
```

Result:

```text
Compiled successfully
Route /progress -> static, 7.34 kB
Route /interview -> static, 7.86 kB
Route /workspace -> static, 62 kB
```

Local integration:

```powershell
cd C:\Users\23027\Documents\quantcouch\quantcoach\backend
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000

cd C:\Users\23027\Documents\quantcouch\quantcoach\frontend
npm run dev -- --hostname 127.0.0.1 --port 3000
```

Browser smoke result:

```text
Opened /interview
Generated interview questions from the factor research prompt
Clicked Practice Answer
Entered a mock answer
Clicked Score My Answer
Observed Saved to training history.
Observed Answer Score
Opened /progress
Observed Progress Dashboard
Observed interview record, average score, recent session, and recommended prompts
Opened /workspace?prompt=...
Observed agent summary, learning timeline, mindmap, parameters, risks, and interview follow-ups
Returned to /progress
Observed workspace record, workspace sessions, common risks, recent sessions, and recommendation actions
```

Note: the first browser attempt reused an older frontend dev process on port 3000, so client-side clicks did not update state. Restarting `npm run dev -- --hostname 127.0.0.1 --port 3000` fixed the issue. A screenshot capture attempt timed out in the browser tool, so no Round 4 screenshot artifact was saved.

### Known Gaps

- localStorage history only works in the current browser on the current machine.
- No backend database.
- No login or account-based profile.
- No cross-device sync.
- Interview scoring is still a rule-template score, not LLM semantic scoring.
- The progress dashboard is heuristic and not a statistically rigorous learner model.

## 2026-05-26 Round 5 - CSV Data Audit Lab

### Goal

Add a frontend-only CSV mock upload and data-field audit training page without changing `/api/analyze`, adding a database, adding login, connecting an LLM, or implementing real backtests.

### Completed

- Added `/data-audit`.
- Added `papaparse` and `@types/papaparse`.
- Added sample CSV:

```text
frontend/public/samples/factor_sample.csv
```

- Added local CSV parsing in the browser.
- Parses up to the first 100 rows for field recognition.
- Shows the first 5 rows as a preview table.
- Added data audit rule engine in `frontend/lib/dataAudit.ts`.
- Identifies:
  - time fields
  - asset fields
  - price fields
  - volume fields
  - return fields
  - potential leakage fields
- Added audit risks:
  - missing time field
  - missing price field
  - possible target / future-return leakage
  - missing asset identifier
  - missing volume / liquidity field
  - too few fields
- Added Data Readiness Score:

```text
Initial score = 100
missing time field = -30
missing price field = -35
potential leakage field = -15
missing asset field = -10
missing volume field = -5
field count < 3 = -10
minimum score = 0
```

- Added suitable task recommendations:
  - single-asset timing backtest
  - momentum / moving-average strategy
  - cross-sectional factor research
  - group backtest
  - Rank IC analysis
  - ML prediction training with label boundary warning
  - liquidity / turnover / transaction-cost analysis
- Saves audit records to local training history with `source=data_audit`.
- `/progress` now counts Data Audit Sessions and shows `data_audit` recent sessions.
- Data audit risks flow into Most Common Risks.
- Added `Data Audit` link to the top navigation.

### Verification

Backend:

```powershell
cd C:\Users\23027\Documents\quantcouch\quantcoach\backend
python -m pytest
```

Result:

```text
14 passed in 0.41s
```

Frontend build:

```powershell
cd C:\Users\23027\Documents\quantcouch\quantcoach\frontend
npm run build
```

Result:

```text
Compiled successfully
Route /data-audit -> static, 17.6 kB
```

Browser smoke result:

```text
Open /data-audit
Clicked Use sample schema
Confirmed factor_sample.csv overview
Confirmed field recognition panel
Confirmed date, symbol, close, volume, and future_return fields
Confirmed first rows include AAA and BBB
Confirmed Data Readiness Score
Confirmed WARNING risk for possible target / future-return leakage
Confirmed suitable task recommendations include cross-sectional factor research and Rank IC analysis
Confirmed Saved to training history.
Open /progress
Confirmed Data Audit Sessions
Confirmed data_audit recent session
Confirmed CSV audit: factor_sample.csv
Confirmed Most Common Risks includes 疑似标签或未来收益字段
```

### Known Gaps

- CSV is parsed only in the browser.
- Raw CSV is not uploaded to the backend.
- Only the first 100 rows are parsed for the audit.
- The first 5 rows are shown in the preview.
- No real backtest is run.
- No strict full-file dtype inference.
- No full-file missing-value statistics.
- No large-file streaming or backend profiling.

## 2026-05-26 Round 6 - Factor Lab Minimal Factor Experiment

### Goal

Add a minimal real quant-calculation demo without connecting an LLM, building a full backtest, adding login, adding a database, or changing the `/api/analyze` contract.

### Completed

- Added backend endpoint:

```text
POST /api/factor-lab/analyze
```

- Added backend service `factor_lab_service.py`.
- Added multipart CSV upload support with `python-multipart`.
- Added pandas-based CSV parsing and factor calculation.
- Added required CSV field validation:
  - `date`
  - `symbol`
  - `close`
- Added 1-day momentum factor calculation:

```text
return_1d = close / close.shift(momentum_window) - 1
factor = return_1d
future_return = close.shift(-forward_horizon) / close - 1
```

- Added per-date cross-sectional IC and Rank IC.
- Dates with fewer than 2 valid assets are skipped.
- Added backend tests for:
  - valid sample CSV
  - missing `date`
  - missing `symbol`
  - missing `close`
  - response shape
  - small samples
  - future_return risk prompt
- Added frontend `/factor-lab` page.
- Added frontend `runFactorLab(file, options)` API client using FormData.
- Added Factor Lab response types.
- Added sample CSV:

```text
frontend/public/samples/factor_lab_sample.csv
```

- Added Factor Lab UI:
  - CSV upload
  - Use sample CSV
  - Download sample CSV
  - parameter card
  - Run Factor Experiment button
  - IC Mean
  - Rank IC Mean
  - Valid IC Dates
  - Sample Rows
  - IC series table
  - calculated preview rows
  - explanation cards
  - risk panel
  - recommended next steps
- Saves successful experiments to local training history with `source=factor_lab`.
- `/progress` now counts Factor Lab Sessions and shows `factor_lab` recent sessions.
- Factor Lab risks flow into Most Common Risks.
- TopNav now links to `/factor-lab`.
- `/data-audit` next-step panel now links to Factor Lab.

### Verification

Backend dependency note:

```text
The first pip install attempt used the machine default mirror and failed on pandas with an SSL/proxy issue.
Retrying with official PyPI succeeded.
```

Backend:

```powershell
cd C:\Users\23027\Documents\quantcouch\quantcoach\backend
python -m pip install -r requirements.txt -i https://pypi.org/simple --trusted-host pypi.org --trusted-host files.pythonhosted.org
python -m pytest
```

Result:

```text
21 passed in 1.05s
```

Frontend build:

```powershell
cd C:\Users\23027\Documents\quantcouch\quantcoach\frontend
npm run build
```

Result:

```text
Compiled successfully
Route /factor-lab -> static, 6.22 kB
```

Browser smoke result:

```text
Opened /factor-lab
Clicked Use sample CSV
Confirmed factor_lab_sample.csv loaded
Clicked Run Factor Experiment
Confirmed IC / Rank IC metric section rendered
Confirmed IC series table rendered
Confirmed calculated preview rows rendered
Confirmed future_return 只能用于评价 risk rendered
Confirmed Saved to training history.
Opened /progress
Confirmed Factor Lab Sessions
Confirmed factor_lab recent session
Confirmed Factor Lab: factor_lab_sample.csv
Confirmed Most Common Risks includes future_return 只能用于评价
```

### Known Gaps

- Only `momentum_1d` is supported in the first UI.
- This is factor evaluation, not a full backtest.
- No transaction costs.
- No grouped backtest.
- No out-of-sample validation.
- Small sample results are not stable and have no live-trading meaning.
- No investment advice is provided.

## 2026-05-28 Round 11 - Demo Polish And Deployment Readiness

### Goal

Polish QuantCoach into a demo-ready and portfolio-ready project without adding new quant labs, changing stable backend calculations, adding a database, adding login, or changing existing API contracts.

### Completed

- Reworked the homepage into a clearer product landing and demo entry:
  - Hero positioning.
  - Prompt input.
  - `Start Training`.
  - `Guided Demo`.
  - Product Workflow cards.
  - Why not just Codex section.
  - Demo Path section.
  - Safety Boundary section.
- Added Guided Demo route:

```text
/data-audit?demo=1
```

- Data Audit now auto-loads the sample CSV when `demo=1`.
- Added shared frontend component:

```text
frontend/components/common/SafetyNotice.tsx
```

- Added SafetyNotice to:
  - `/factor-lab`
  - `/backtest-lab`
  - `/sensitivity-lab`
  - `/oos-lab`
- Improved page-top copy for:
  - `/data-audit`
  - `/factor-lab`
  - `/backtest-lab`
  - `/sensitivity-lab`
  - `/oos-lab`
  - `/interview`
  - `/progress`
- Completed demo path navigation:
  - Data Audit -> Factor Lab
  - Factor Lab -> Backtest Lab
  - Backtest Lab -> Sensitivity Lab
  - Sensitivity Lab -> OOS Lab
  - OOS Lab -> Interview
  - Interview -> Progress
- Added docs:
  - `docs/DEMO_GUIDE.md`
  - `docs/INTERVIEW_TALK_TRACK.md`
  - `docs/PORTFOLIO_SUMMARY.md`
  - `docs/DEPLOYMENT_GUIDE.md`
  - `docs/screenshots/.gitkeep`
- Reworked root README into a formal portfolio/project README.
- Updated frontend README with Guided Demo and SafetyNotice notes.

### Verification

Backend:

```powershell
cd C:\Users\23027\Documents\quantcouch\quantcoach\backend
python -m pytest
```

Result:

```text
57 passed in 2.68s
```

Frontend:

```powershell
cd C:\Users\23027\Documents\quantcouch\quantcoach\frontend
npm run build
```

Result:

```text
Compiled successfully
Route / -> static, 5.45 kB
Route /data-audit -> static, 14.9 kB
Route /factor-lab -> static, 5.17 kB
Route /backtest-lab -> static, 5.73 kB
Route /sensitivity-lab -> static, 5.62 kB
Route /oos-lab -> static, 5.87 kB
Route /interview -> static, 10.4 kB
Route /progress -> static, 4.96 kB
```

Manual browser checks:

```text
Homepage opens and shows Guided Demo, Product Workflow, Why not just Codex, Demo Path, and Safety Boundary
TopNav shows Workspace, Data Audit, Factor Lab, Backtest Lab, Sensitivity, OOS Lab, Interview, and Progress
Guided Demo opens /data-audit?demo=1
Data Audit sample auto-loads and shows Data Readiness Score
Factor Lab, Backtest Lab, Sensitivity Lab, and OOS Lab open
SafetyNotice is visible on all four core Lab pages
Progress Dashboard opens
Factor Lab sample run succeeds
Coach Explain still shows Template explanation, Risk Review, and Interview Answer
New docs exist under docs/
```

### Known Gaps

- No production deployment has been performed yet.
- Screenshots are prepared as placeholders but not captured in this round.
- No database or login.
- localStorage history remains browser-local.
- Coach Explain defaults to fallback templates unless OpenAI is configured.
- Quant labs remain teaching demos and do not provide investment advice.

## 2026-05-28 Round 12 - Deployment Hardening And Production Readiness

### Goal

Prepare QuantCoach for Vercel frontend deployment and Render/Railway/Fly.io backend deployment without adding product features, adding new quant labs, changing existing APIs, or refactoring backend calculation logic.

### Completed

- Confirmed backend CORS reads `CORS_ORIGINS` from environment variables.
- Confirmed backend `.env.example` includes:
  - `APP_ENV`
  - `CORS_ORIGINS`
  - `OPENAI_API_KEY`
  - `COACH_LLM_PROVIDER`
  - `COACH_LLM_MODEL`
- Confirmed frontend `.env.example` includes `NEXT_PUBLIC_API_BASE_URL`.
- Added backend Linux start script:

```text
backend/start.sh
```

- Added Railway-compatible Procfile:

```text
backend/Procfile
```

- Added Render blueprint:

```text
render.yaml
```

- Added deployment checklist:

```text
docs/DEPLOYMENT_CHECKLIST.md
```

- Expanded deployment guide with:
  - local development
  - backend deployment
  - Render
  - Railway
  - Fly.io
  - Vercel
  - environment variables
  - CORS setup
  - smoke tests
  - troubleshooting
- Updated README with Deployment Quick Start, production env vars, health check, and checklist links.
- Updated backend and frontend README deployment notes.

### Verification

Backend:

```powershell
cd C:\Users\23027\Documents\quantcouch\quantcoach\backend
python -m pytest
```

Result:

```text
57 passed in 2.93s
```

Frontend build:

```powershell
cd C:\Users\23027\Documents\quantcouch\quantcoach\frontend
npm run build
```

Result:

```text
Compiled successfully
```

Production start smoke:

```powershell
cd C:\Users\23027\Documents\quantcouch\quantcoach\frontend
npm run start -- --hostname 127.0.0.1 --port 3001
```

Result:

```text
http://127.0.0.1:3001 -> 200 OK
```

Production route smoke:

```text
/ -> 200
/workspace -> 200
/data-audit -> 200
/factor-lab -> 200
/backtest-lab -> 200
/sensitivity-lab -> 200
/oos-lab -> 200
/interview -> 200
/progress -> 200
```

Backend health smoke:

```text
http://127.0.0.1:8000/api/health -> 200 OK
status=ok
service=quantcoach-backend
```

Backend production-style start smoke:

```powershell
cd C:\Users\23027\Documents\quantcouch\quantcoach\backend
python -m uvicorn app.main:app --host 0.0.0.0 --port 8010
```

Result:

```text
http://127.0.0.1:8010/api/health -> 200 OK
status=ok
service=quantcoach-backend
```

### Known Gaps

- No real deployment has been performed yet.
- CORS production domain must be set after the frontend URL is known.
- Training history remains browser-local localStorage.
- No database or login.
- OpenAI key remains optional.
- Labs remain teaching demos and do not provide investment advice.

## 2026-05-26 Round 7 - Backtest Lab Quantile Backtest Demo

### Goal

Add a minimal grouped-backtest teaching demo without connecting an LLM, building a complex trading system, adding login, adding a database, or changing the `/api/analyze` contract.

### Completed

- Added backend endpoint:

```text
POST /api/backtest-lab/analyze
```

- Added backend service `backtest_lab_service.py`.
- Added pandas-based CSV parsing and required field validation:
  - `date`
  - `symbol`
  - `close`
- Added momentum factor calculation:

```text
factor = close / close.shift(momentum_window) - 1
future_return = close.shift(-forward_horizon) / close - 1
```

- Added per-date quantile grouping with labels `G1_low ... G{n}_high`.
- Added qcut grouping with rank fallback when duplicate factor values collapse bins.
- Added group mean forward returns.
- Added spread metrics:
  - `top_mean_return`
  - `bottom_mean_return`
  - `top_bottom_spread`
  - `cost_adjusted_spread`
  - `is_monotonic`
- Added backend tests for:
  - valid sample CSV
  - missing `date`
  - missing `symbol`
  - missing `close`
  - response shape
  - group count larger than valid asset count
  - future_return risk prompt
  - cost-adjusted spread field
- Added frontend `/backtest-lab` page.
- Added frontend `runBacktestLab(file, options)` API client using FormData.
- Added Backtest Lab response types.
- Added sample CSV:

```text
frontend/public/samples/backtest_lab_sample.csv
```

- Added Backtest Lab UI:
  - CSV upload
  - Use sample CSV
  - Download sample CSV
  - parameter card
  - Run Quantile Backtest button
  - Top-Bottom Spread
  - Cost Adjusted Spread
  - Is Monotonic
  - Valid Dates
  - group returns table
  - daily group returns table
  - calculated preview rows
  - explanation cards
  - risk panel
  - recommended next steps
- Saves successful experiments to local training history with `source=backtest_lab`.
- `/progress` now counts Backtest Lab Sessions and shows `backtest_lab` recent sessions.
- Backtest Lab risks flow into Most Common Risks.
- TopNav now links to `/backtest-lab`.
- `/factor-lab` next-step panel now links to Backtest Lab.

### Verification

Backend:

```powershell
cd C:\Users\23027\Documents\quantcouch\quantcoach\backend
python -m pytest
```

Result:

```text
29 passed in 1.14s
```

Frontend build:

```powershell
cd C:\Users\23027\Documents\quantcouch\quantcoach\frontend
npm run build
```

Result:

```text
Compiled successfully
Route /backtest-lab -> static, 6.84 kB
```

Browser smoke result:

```text
Opened /backtest-lab
Clicked Use sample CSV
Confirmed backtest_lab_sample.csv loaded
Clicked Run Quantile Backtest
Confirmed Top-Bottom Spread rendered
Confirmed Cost Adjusted Spread rendered
Confirmed Is Monotonic rendered
Confirmed Group Returns rendered
Confirmed future_return risk rendered
Confirmed Saved to training history.
Opened /progress
Confirmed Backtest Lab Sessions
Confirmed backtest_lab recent session
Confirmed Backtest Lab: backtest_lab_sample.csv
Confirmed Most Common Risks includes a Backtest Lab risk
```

### Known Gaps

- Current demo only supports `momentum_1d` in the UI.
- This is a grouped-return teaching demo, not a full trading system.
- No realistic slippage model.
- No liquidity constraints.
- No real rebalance execution.
- No out-of-sample validation.
- Small sample results are not stable and have no live-trading meaning.
- No investment advice is provided.

## 2026-05-27 Round 8 - Sensitivity Lab Parameter Robustness Demo

### Goal

Add a parameter sensitivity teaching demo without connecting an LLM, building a complex trading system, adding login, adding a database, or changing the `/api/analyze` contract.

### Completed

- Added backend endpoint:

```text
POST /api/sensitivity-lab/analyze
```

- Added backend service `sensitivity_lab_service.py`.
- Lightly extracted reusable Backtest Lab helpers so Sensitivity Lab can reuse the existing grouped-return calculation.
- Added parameter parsing for:
  - `momentum_windows`
  - `group_counts`
  - `transaction_costs`
  - `forward_horizon`
- Added parameter-grid results:
  - `top_bottom_spread`
  - `cost_adjusted_spread`
  - `is_monotonic`
  - `valid_dates`
  - `valid_rows`
- Added summary metrics:
  - best parameter combination by cost-adjusted spread
  - worst parameter combination by cost-adjusted spread
  - `positive_ratio`
  - `monotonic_ratio`
  - `cost_sensitive`
  - `stability_score`
- Added backend tests for:
  - valid sample CSV
  - missing `date`
  - missing `symbol`
  - missing `close`
  - response shape
  - parameter combination count
  - stability score range
  - parameter-overfitting risk
  - small samples
- Added frontend `/sensitivity-lab` page.
- Added frontend `runSensitivityLab(file, options)` API client using FormData.
- Added Sensitivity Lab response types.
- Added Sensitivity Lab UI:
  - CSV upload
  - Use sample CSV
  - Download sample CSV
  - parameter-grid card
  - Run Sensitivity Analysis button
  - Stability Score
  - Positive Ratio
  - Monotonic Ratio
  - Cost Sensitive
  - Best/Worst parameter combinations
  - Results Table
  - explanation cards
  - risk panel
  - recommended next steps
- Saves successful scans to local training history with `source=sensitivity_lab`.
- `/progress` now counts Sensitivity Sessions and shows `sensitivity_lab` recent sessions.
- Sensitivity Lab risks flow into Most Common Risks.
- TopNav now links to `/sensitivity-lab`.
- `/backtest-lab` next-step panel now links to Sensitivity Lab.

### Verification

Backend:

```powershell
cd C:\Users\23027\Documents\quantcouch\quantcoach\backend
python -m pytest
```

Result:

```text
38 passed in 1.73s
```

Frontend build:

```powershell
cd C:\Users\23027\Documents\quantcouch\quantcoach\frontend
npm run build
```

Result:

```text
Compiled successfully
Route /sensitivity-lab -> static, 6.89 kB
```

Browser smoke result:

```text
Opened /sensitivity-lab
Clicked Use sample CSV
Confirmed backtest_lab_sample.csv loaded
Clicked Run Sensitivity Analysis
Confirmed Stability Score rendered
Confirmed Positive Ratio rendered
Confirmed Monotonic Ratio rendered
Confirmed Cost Sensitive rendered
Confirmed Best/Worst parameter combination cards rendered
Confirmed Results Table rendered
Confirmed 参数过拟合风险 rendered
Confirmed Saved to training history.
Opened /progress
Confirmed Sensitivity Sessions
Confirmed sensitivity_lab recent session
Confirmed Sensitivity Lab: backtest_lab_sample.csv
Confirmed Most Common Risks includes a Sensitivity Lab risk
```

### Known Gaps

- Current demo only scans small comma-separated parameter grids.
- This is a parameter sensitivity demo, not sample-out validation.
- No realistic slippage model.
- No liquidity constraints.
- No real rebalance execution.
- Small sample results are not stable and have no live-trading meaning.
- No investment advice is provided.

## 2026-05-27 Round 9 - Coach Explain JSON Schema API

### Goal

Add an explanation-only Coach API for existing lab results. The Coach can explain results, review risks, generate interview wording, and recommend next learning steps without participating in numeric calculation or modifying results.

### Completed

- Added backend endpoint:

```text
POST /api/coach/explain
```

- Added Pydantic schemas:
  - `CoachExplainRequest`
  - `CoachExplainResponse`
  - `CoachExplanationBlock`
  - `CoachRiskReviewItem`
  - `CoachInterviewAnswer`
- Added backend services:
  - `coach_service.py`
  - `coach_prompt_builder.py`
  - `coach_fallback.py`
- Added deterministic fallback explanations for:
  - `data_audit`
  - `factor_lab`
  - `backtest_lab`
  - `sensitivity_lab`
  - `workspace`
  - `interview`
- Added optional OpenAI path guarded by:

```text
OPENAI_API_KEY
COACH_LLM_PROVIDER
COACH_LLM_MODEL
```

- Added strict prompt constraints:
  - do not change payload values
  - do not recompute metrics
  - do not invent metrics
  - do not provide investment advice
  - output schema-valid JSON only
- Added tests for fallback behavior, source-specific content, empty payloads, invalid source type, disclaimer, and no external API dependency.
- Added frontend API client `explainWithCoach`.
- Added frontend `CoachExplanationPanel`.
- Connected `Explain this result` to:
  - `/factor-lab`
  - `/backtest-lab`
  - `/sensitivity-lab`

### Verification

Backend:

```powershell
cd C:\Users\23027\Documents\quantcouch\quantcoach\backend
python -m pytest
```

Result:

```text
47 passed in 1.69s
```

Frontend build:

```powershell
cd C:\Users\23027\Documents\quantcouch\quantcoach\frontend
npm run build
```

Result:

```text
Compiled successfully
Factor Lab, Backtest Lab, and Sensitivity Lab routes compile with Coach explain controls.
```

Browser smoke result:

```text
Started backend with OPENAI_API_KEY empty and COACH_LLM_PROVIDER=none
Opened /factor-lab
Clicked Use sample CSV
Clicked Run Factor Experiment
Clicked Explain this result
Confirmed Template explanation
Confirmed Executive Summary
Confirmed Risk Review
Confirmed Interview Answer
Confirmed disclaimer
Opened /backtest-lab and repeated the same flow
Confirmed Template explanation, Executive Summary, Risk Review, Interview Answer, and disclaimer
Opened /sensitivity-lab and repeated the same flow
Confirmed Template explanation, Executive Summary, Risk Review, Interview Answer, and disclaimer
```

### Known Gaps

- Default provider is fallback unless OpenAI is configured.
- Tests do not cover live external OpenAI calls.
- Coach Explain is not yet connected to Data Audit or Workspace.
- LLM does not and must not participate in numeric calculation.
- Explanation quality depends on payload quality.
- No investment advice is provided.

## 2026-05-27 Round 10 - Out-of-Sample Lab Validation Demo

### Goal

Add a simplified out-of-sample validation teaching demo without building a real trading system, adding login, adding a database, or changing existing `/api/analyze`, Factor Lab, Backtest Lab, Sensitivity Lab, or Coach Explain contracts.

### Completed

- Added backend endpoint:

```text
POST /api/oos-lab/analyze
```

- Added backend service `oos_lab_service.py`.
- Reused the existing Backtest Lab grouped-return calculation for train/test evaluation.
- Added date-based train/test splitting with `train_ratio=0.6` by default.
- Added train-period parameter scan for comma-separated `momentum_windows`.
- Added selected-parameter logic:
  - choose the train result with the highest `cost_adjusted_spread`
  - evaluate the same selected `momentum_window` on the test period
- Added generalization metrics:
  - `train_cost_adjusted_spread`
  - `test_cost_adjusted_spread`
  - `degradation`
  - `degradation_ratio`
  - `passed_oos`
  - `overfitting_risk`
- Added OOS risks for sample-out degradation, parameter overfitting, small samples, non-trading-system boundary, and no investment advice.
- Extended Coach Explain `source_type` to support `oos_lab`.
- Added OOS fallback explanation, risk review, and interview answer framing.
- Added backend tests for:
  - valid sample CSV
  - missing `date`
  - missing `symbol`
  - missing `close`
  - response shape
  - `passed_oos`
  - overfitting-risk bucket
  - too-few-date handling
  - sample-out / overfitting risk prompts
  - Coach `oos_lab` fallback response
- Added frontend `/oos-lab` page.
- Added frontend `runOosLab(file, options)` API client using FormData.
- Added OOS Lab response types.
- Added sample CSV:

```text
frontend/public/samples/oos_lab_sample.csv
```

- Added OOS Lab UI:
  - CSV upload
  - Use sample CSV
  - Download sample CSV
  - parameter settings card
  - Run OOS Validation button
  - Train/Test Split card
  - Selected Parameter card
  - Train vs Test metric cards
  - Train Results table
  - Test Result card
  - explanation cards
  - risk panel
  - recommended next steps
  - Coach Explain panel
- Saves successful OOS runs to local training history with `source=oos_lab`.
- `/progress` now counts OOS Lab Sessions and shows `oos_lab` recent sessions.
- OOS Lab risks flow into Most Common Risks.
- TopNav now links to `/oos-lab`.
- `/sensitivity-lab` next-step panel now links to OOS Lab.

### Verification

Backend:

```powershell
cd C:\Users\23027\Documents\quantcouch\quantcoach\backend
python -m pytest
```

Result:

```text
57 passed in 1.99s
```

Frontend build:

```powershell
cd C:\Users\23027\Documents\quantcouch\quantcoach\frontend
npm run build
```

Result:

```text
Compiled successfully
Route /oos-lab -> static, 5.65 kB
```

Browser smoke result:

```text
Started backend on http://127.0.0.1:8000
Started frontend on http://127.0.0.1:3000
Opened /oos-lab
Clicked Use sample CSV
Confirmed Loaded: oos_lab_sample.csv
Clicked Run OOS Validation
Confirmed Train/Test Split rendered
Confirmed Selected Parameter rendered
Confirmed Train vs Test rendered
Confirmed Overfitting Risk rendered
Confirmed sample-out risk panel rendered
Confirmed Saved to training history.
Clicked Explain this result
Confirmed Template explanation
Confirmed Executive Summary
Confirmed Risk Review
Confirmed Interview Answer
Opened /progress
Confirmed OOS Lab Sessions
Confirmed oos_lab recent session
Confirmed OOS Lab: oos_lab_sample.csv
Confirmed Most Common Risks includes OOS risk
```

### Known Gaps

- Current OOS Lab is a simplified train/test validation demo.
- It is not a real trading system.
- No realistic slippage model.
- No liquidity constraints.
- No real rebalance execution.
- Date split is simple and not a rolling or walk-forward validation.
- Small sample results are not stable and have no live-trading meaning.
- No investment advice is provided.
