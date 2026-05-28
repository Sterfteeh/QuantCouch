# QuantCoach Frontend

Next.js App Router frontend for the QuantCoach MVP.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- React Flow via `@xyflow/react`
- `lucide-react` icons
- `papaparse` for local CSV parsing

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

## Vercel Deployment

Use the default Next.js deployment settings.

If the repository root is `quantcoach`:

```text
Root Directory: frontend
Build Command: npm run build
```

If deploying from the outer `quantcouch` repository:

```text
Root Directory: quantcoach/frontend
Build Command: npm run build
```

Production environment variable:

```env
NEXT_PUBLIC_API_BASE_URL=https://your-backend-domain.com
```

## Pages

- `/`: home page with product intro, prompt input, and feature cards.
- `/`: now includes Guided Demo, Product Workflow, Why not just Codex, Demo Path, and Safety Boundary sections.
- `/workspace`: training workspace. Reads `prompt` from the URL and calls the backend automatically.
- `/interview`: Interview Defense Mode with question generation, difficulty/category filters, answer practice, mock scoring, missing points, and improved answers.
- `/data-audit`: local CSV field audit lab with preview, readiness score, leakage warnings, and recommended quant tasks.
- `/factor-lab`: minimal factor experiment from CSV with IC, Rank IC, explanations, and risk prompts.
- `/backtest-lab`: minimal quantile backtest demo from CSV with group returns, top-bottom spread, cost-adjusted spread, and risk prompts.
- `/sensitivity-lab`: parameter sensitivity demo from CSV with stability score, positive ratio, monotonic ratio, cost sensitivity, and best/worst parameter combinations.
- `/oos-lab`: out-of-sample validation demo from CSV with train/test split, selected train parameter, test degradation, and overfitting risk.
- `/progress`: local learning profile dashboard based on browser training history.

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

## Local Training History

Training history is stored in browser `localStorage`.

Storage key:

```text
quantcoach_training_history_v1
```

Record fields:

```text
id, createdAt, source, prompt, taskType, problemTitle,
question, answer, totalScore, coverageScore, clarityScore,
riskAwarenessScore, coveredPoints, missingPoints,
knowledgePoints, risks, nextRecommendedTopic
```

Saved events:

- `/workspace`: saves one record after a successful backend analyze call.
- `/interview`: saves one record after `Score My Answer`.
- `/data-audit`: saves one record after a CSV audit, with `source=data_audit`.
- `/factor-lab`: saves one record after a successful factor experiment, with `source=factor_lab`.
- `/backtest-lab`: saves one record after a successful quantile backtest demo, with `source=backtest_lab`.
- `/sensitivity-lab`: saves one record after a successful parameter sensitivity scan, with `source=sensitivity_lab`.
- `/oos-lab`: saves one record after a successful out-of-sample validation run, with `source=oos_lab`.

`/progress` uses this history to show total sessions, average interview score, ability progress bars, common missing points, common risks, weak areas, recent sessions, and recommended next prompts.

## Data Audit Lab

`/data-audit` uses `papaparse` to parse CSV files in the browser.

Current behavior:

- Supports `.csv` files.
- Parses at most the first 100 rows for field recognition.
- Shows the first 5 rows as a preview.
- Does not upload the raw CSV to the backend.
- Identifies time, asset, price, volume, return, and potential leakage fields.
- Produces a 0-100 Data Readiness Score.
- Saves audit risks into local training history.

Sample file:

```text
frontend/public/samples/factor_sample.csv
```

## Factor Lab

`/factor-lab` sends a CSV file to the local FastAPI backend and runs a minimal factor-evaluation demo.

Current behavior:

- Requires `date`, `symbol`, and `close`.
- Computes a 1-day momentum factor.
- Computes future 1-day return only for evaluation.
- Computes cross-sectional IC and Rank IC by date.
- Shows metric cards, IC series, calculated preview rows, explanations, risks, and next steps.
- Saves risks into local training history as `source=factor_lab`.

Sample file:

```text
frontend/public/samples/factor_lab_sample.csv
```

## Backtest Lab

`/backtest-lab` sends a CSV file to the local FastAPI backend and runs a minimal quantile backtest teaching demo.

Current behavior:

- Requires `date`, `symbol`, and `close`.
- Computes a momentum factor from `close / close.shift(momentum_window) - 1`.
- Computes future return only for evaluation.
- Groups assets by factor value for each date.
- Computes group mean forward returns, top-bottom spread, and a simplified cost-adjusted spread.
- Shows metric cards, group returns, daily group returns, calculated preview rows, explanations, risks, and next steps.
- Saves risks into local training history as `source=backtest_lab`.
- Does not model real orders, positions, slippage, liquidity, or full portfolio execution.

Sample file:

```text
frontend/public/samples/backtest_lab_sample.csv
```

## Sensitivity Lab

`/sensitivity-lab` sends a CSV file to the local FastAPI backend and scans a small parameter grid.

Current behavior:

- Reuses the Backtest Lab CSV schema: `date`, `symbol`, and `close`.
- Scans comma-separated `momentum_windows`, `group_counts`, and `transaction_costs`.
- Uses `forward_horizon=1` by default.
- Computes top-bottom spread and simplified cost-adjusted spread for each parameter combination.
- Shows Stability Score, Positive Ratio, Monotonic Ratio, Cost Sensitive, Best/Worst combinations, a results table, explanations, risks, and next steps.
- Saves risks into local training history as `source=sensitivity_lab`.
- Does not do sample-out validation, realistic slippage, liquidity modeling, or execution simulation.

Sample file:

```text
frontend/public/samples/backtest_lab_sample.csv
```

## Out-of-Sample Lab

`/oos-lab` sends a CSV file to the local FastAPI backend and runs a minimal train/test validation demo.

Current behavior:

- Reuses the lab CSV schema: `date`, `symbol`, and `close`.
- Splits unique dates by `train_ratio=0.6` by default.
- Scans comma-separated `momentum_windows` on the train period.
- Selects the window with the highest train cost-adjusted spread.
- Evaluates the same selected window on the test period.
- Shows Train/Test Split, Selected Parameter, Train vs Test metrics, degradation, passed_oos, overfitting risk, train results, explanations, risks, and next steps.
- Saves risks into local training history as `source=oos_lab`.
- Supports `Explain this result` through the Coach explanation panel.
- Does not do rolling-window validation, realistic slippage, liquidity modeling, or execution simulation.

Sample file:

```text
frontend/public/samples/oos_lab_sample.csv
```

## Coach Explain

Factor Lab, Backtest Lab, Sensitivity Lab, and OOS Lab show an `Explain this result` button after a successful run.

Current behavior:

- Calls `POST /api/coach/explain`.
- Sends the existing lab result as payload.
- Displays executive summary, learning explanation, risk review, interview answer, next steps, and disclaimer.
- Shows provider badge:
  - `Template explanation` when backend provider is `fallback`.
  - `LLM assisted explanation` when backend provider is `openai`.
- Does not ask the LLM to calculate or change metrics.
- Does not save a separate training-history record in this first version.

## Demo Polish

- `Guided Demo` on the homepage opens `/data-audit?demo=1`.
- Data Audit auto-loads the sample CSV when `demo=1`.
- Core lab pages share `SafetyNotice`.
- Recommended next-step links form a complete demo path:
  - Data Audit -> Factor Lab
  - Factor Lab -> Backtest Lab
  - Backtest Lab -> Sensitivity Lab
  - Sensitivity Lab -> OOS Lab
  - OOS Lab -> Interview
  - Interview -> Progress

## Fallback Behavior

If `POST /api/analyze` fails, `/workspace` and `/interview` show a warning and render clearly marked fallback sample data.

## Current Limits

- No real LLM.
- No real semantic answer grading.
- No full backtest charts, positions, transaction costs, or equity curve.
- No backend CSV upload; CSV audit is local browser parsing only.
- Factor Lab sends the selected CSV to the local backend for a minimal calculation, but does not store raw files.
- Backtest Lab sends the selected CSV to the local backend for a minimal grouped-return demo, but does not store raw files or perform a full trading backtest.
- Sensitivity Lab sends the selected CSV to the local backend for a parameter scan, but does not store raw files or prove production robustness.
- OOS Lab sends the selected CSV to the local backend for a simplified train/test validation demo, but does not store raw files or prove production robustness.
- Coach Explain only interprets existing results and does not provide investment advice.
- No backend persistence, login, account profile, or cross-device sync.
- No speech or voice input.
