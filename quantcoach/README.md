# QuantCoach

QuantCoach is a learning-oriented quant training Agent workspace for students preparing for quant research, quant development, financial engineering, and data science internships.

The MVP is intentionally simple: the backend uses deterministic rules plus minimal factor, grouped-backtest, and parameter-sensitivity demos, and the frontend renders structured training workflows. There is no real LLM, database, login, payment, voice input, trading, or full backtest engine yet.

## Current Status

- Backend FastAPI service is implemented.
- `GET /api/health` and `POST /api/analyze` are available.
- Frontend Next.js App Router MVP is implemented.
- The home page lets users submit a quant task.
- The workspace calls the backend and renders chat, learning steps, React Flow mindmap, parameters, risks, knowledge points, interview follow-ups, and a study summary.
- `/interview` is now an independent Interview Defense Mode page with question generation, filters, answer practice, mock scoring, missing points, and improved answers.
- `/progress` is now a local learning profile dashboard backed by browser `localStorage`.
- Workspace analyses and interview answer scores are saved to local training history.
- `/data-audit` is a local CSV Data Audit Lab that parses CSV fields in the browser, scores data readiness, flags leakage risks, and saves `data_audit` training records.
- `/factor-lab` runs a minimal backend factor experiment from CSV: 1-day momentum, future 1-day return, IC, Rank IC, explanations, and risks.
- `/backtest-lab` runs a minimal quantile backtest training demo from CSV: momentum factor groups, group forward returns, top-bottom spread, cost-adjusted spread, monotonicity, explanations, and risks.
- `/sensitivity-lab` scans momentum windows, group counts, and transaction costs to teach parameter robustness, cost sensitivity, and overfitting risk.
- `/oos-lab` runs a train/test out-of-sample validation demo to teach parameter selection, test degradation, and overfitting risk.
- `/api/coach/explain` provides structured Coach explanations for lab results. It uses fallback templates by default and can optionally use OpenAI when configured.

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

Optional Coach LLM environment variables:

```env
OPENAI_API_KEY=
COACH_LLM_PROVIDER=none
COACH_LLM_MODEL=gpt-4.1-mini
```

When `OPENAI_API_KEY` is empty or `COACH_LLM_PROVIDER=none`, Coach explanations use deterministic fallback templates.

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

Progress:

1. Complete at least one workspace analysis or interview scoring session.
2. Open `http://127.0.0.1:3000/progress`.
3. Review total sessions, interview sessions, workspace sessions, and average score.
4. Check Coverage, Clarity, and Risk Awareness progress bars.
5. Review weak areas, common missing points, common risks, and recent sessions.
6. Start the next recommended prompt in either Workspace or Interview mode.

Data Audit:

1. Open `http://127.0.0.1:3000/data-audit`.
2. Upload a `.csv` file or use the bundled sample CSV.
3. Review field recognition, the first 5 preview rows, readiness score, audit risks, and suitable quant tasks.
4. The raw CSV is parsed locally in the browser and is not uploaded to the backend.
5. The audit result is saved to local training history with `source=data_audit`.

Factor Lab:

1. Open `http://127.0.0.1:3000/factor-lab`.
2. Upload a CSV with `date`, `symbol`, and `close`, or use the bundled sample CSV.
3. Click `Run Factor Experiment`.
4. Review IC Mean, Rank IC Mean, valid IC dates, calculated rows, explanations, and risks.
5. The result is saved to local training history with `source=factor_lab`.

Backtest Lab:

1. Open `http://127.0.0.1:3000/backtest-lab`.
2. Upload a CSV with `date`, `symbol`, and `close`, or use the bundled sample CSV.
3. Click `Run Quantile Backtest`.
4. Review Top-Bottom Spread, Cost Adjusted Spread, monotonicity, group returns, daily group returns, explanations, and risks.
5. The result is saved to local training history with `source=backtest_lab`.

Sensitivity Lab:

1. Open `http://127.0.0.1:3000/sensitivity-lab`.
2. Upload a CSV with `date`, `symbol`, and `close`, or use the bundled Backtest Lab sample CSV.
3. Configure `momentum_windows`, `group_counts`, `transaction_costs`, and `forward_horizon`.
4. Click `Run Sensitivity Analysis`.
5. Review Stability Score, Positive Ratio, Monotonic Ratio, Cost Sensitive, Best/Worst combinations, results table, explanations, and risks.
6. The result is saved to local training history with `source=sensitivity_lab`.

Out-of-Sample Lab:

1. Open `http://127.0.0.1:3000/oos-lab`.
2. Upload a CSV with `date`, `symbol`, and `close`, or use the bundled OOS Lab sample CSV.
3. Configure `train_ratio`, `momentum_windows`, `group_count`, `transaction_cost`, and `forward_horizon`.
4. Click `Run OOS Validation`.
5. Review Train/Test Split, Selected Parameter, Train vs Test metrics, degradation, passed_oos, and overfitting risk.
6. Click `Explain this result` to get a Coach explanation and interview framing.
7. The result is saved to local training history with `source=oos_lab`.

Coach Explain:

1. Run Factor Lab, Backtest Lab, Sensitivity Lab, or OOS Lab.
2. Click `Explain this result`.
3. Review the Coach explanation card: executive summary, learning explanation, risk review, interview answer, next steps, and disclaimer.
4. The default provider is `fallback`; with OpenAI configured it can return `openai`.

Local history key:

```text
quantcoach_training_history_v1
```

## Current Limits

- No real LLM integration.
- No real semantic answer scoring.
- No full backtest engine, trading simulation, transaction-cost model, or investment advice.
- CSV audit is local field profiling only; no raw file upload or real backtest is performed.
- Factor Lab is a minimal factor-evaluation demo; `future_return` is used only for evaluation and must not be used as a signal.
- Backtest Lab is a minimal grouped-return teaching demo; it is not a full trading system and does not model real slippage, liquidity, or execution constraints.
- Sensitivity Lab is a parameter-scan teaching demo; it does not perform sample-out validation or prove production robustness.
- OOS Lab is a simplified sample-out validation demo; it does not perform rolling-window validation, full execution simulation, or production robustness proof.
- Coach Explain only explains existing results; it does not recalculate metrics, modify results, or provide investment advice.
- No user login, database, or account-based learning profile.
- Progress history is browser-local only and does not sync across devices.
- No voice input or speech recognition.
- Fallback sample data appears if the backend is unavailable.
