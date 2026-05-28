# QuantCoach Backend

FastAPI backend for the QuantCoach MVP. This first version uses a deterministic rule engine and templates instead of a real LLM or backtest engine.

## Features In This Round

- `GET /api/health` service health check.
- `POST /api/analyze` structured quant training analysis.
- `POST /api/factor-lab/analyze` minimal CSV factor evaluation demo.
- `POST /api/backtest-lab/analyze` minimal CSV quantile backtest teaching demo.
- `POST /api/sensitivity-lab/analyze` minimal CSV parameter sensitivity teaching demo.
- `POST /api/oos-lab/analyze` minimal CSV train/test out-of-sample validation demo.
- `POST /api/coach/explain` structured result explanation API with fallback templates and optional OpenAI support.
- Keyword-based task detection:
  - `factor_research`
  - `timing_backtest`
  - `ml_prediction`
  - `pair_trading`
  - `general_quant_training`
- Pydantic response contract for problem cards, knowledge points, learning steps, parameters, risks, mindmap data, interview questions, and study summary.
- Pytest coverage for health, analyze response shape, and task-type detection.
- Pytest coverage for Factor Lab success, missing required fields, response shape, small samples, and future-return risk prompts.
- Pytest coverage for Backtest Lab success, missing required fields, response shape, small samples, future-return risk prompts, and cost-adjusted spread.
- Pytest coverage for Sensitivity Lab success, missing required fields, parameter-grid size, stability score, risk prompts, and small samples.
- Pytest coverage for OOS Lab success, missing required fields, train/test response shape, overfitting-risk buckets, too-few-date handling, and risk prompts.
- Pytest coverage for Coach explain fallback behavior, source-specific explanations, disclaimer, invalid source handling, and no external API dependency in tests.

## Setup

```powershell
cd quantcoach\backend
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
```

macOS/Linux:

```bash
cd quantcoach/backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## Environment

Copy the example file if you want local overrides:

```powershell
Copy-Item .env.example .env
```

Default values:

```env
APP_ENV=development
CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
OPENAI_API_KEY=
COACH_LLM_PROVIDER=none
COACH_LLM_MODEL=gpt-4.1-mini
```

Coach Explain uses fallback templates unless `COACH_LLM_PROVIDER=openai` and `OPENAI_API_KEY` is set. Tests do not call the external OpenAI API.

## Run

```powershell
python -m uvicorn app.main:app --reload --port 8000
```

Backend base URL:

```text
http://127.0.0.1:8000
```

Interactive API docs:

```text
http://127.0.0.1:8000/docs
```

## Production Start

Linux deployment platforms can use:

```bash
bash start.sh
```

or:

```bash
uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

`start.sh` falls back to port `8000` when `PORT` is not set.

## Test Health

```powershell
Invoke-RestMethod http://127.0.0.1:8000/api/health
```

Expected response:

```json
{
  "status": "ok",
  "service": "quantcoach-backend"
}
```

## Test Analyze

```powershell
Invoke-RestMethod `
  -Method Post `
  -Uri http://127.0.0.1:8000/api/analyze `
  -ContentType "application/json" `
  -Body '{"user_input":"给定股票日频数据，设计一个因子并回测，评价它是否有效。","mode":"intern_training"}'
```

The response includes:

- `problem_card`
- `knowledge_points`
- `learning_steps`
- `parameters`
- `risks`
- `mindmap`
- `interview_questions`
- `study_summary`

## Test Factor Lab

`POST /api/factor-lab/analyze` accepts `multipart/form-data`:

- `file`: CSV file
- `factor_name`: default `momentum_1d`
- `momentum_window`: default `1`
- `forward_horizon`: default `1`

PowerShell example:

```powershell
Invoke-RestMethod `
  -Method Post `
  -Uri http://127.0.0.1:8000/api/factor-lab/analyze `
  -Form @{
    file = Get-Item "C:\Users\23027\Documents\quantcouch\quantcoach\frontend\public\samples\factor_lab_sample.csv"
    factor_name = "momentum_1d"
    momentum_window = "1"
    forward_horizon = "1"
  }
```

The response includes:

- `experiment`
- `data_profile`
- `metrics`
- `ic_series`
- `preview_rows`
- `explanations`
- `risks`
- `next_steps`

## Test Backtest Lab

`POST /api/backtest-lab/analyze` accepts `multipart/form-data`:

- `file`: CSV file
- `factor_name`: default `momentum_1d`
- `momentum_window`: default `1`
- `forward_horizon`: default `1`
- `group_count`: default `3`
- `transaction_cost`: default `0.001`

PowerShell example:

```powershell
Invoke-RestMethod `
  -Method Post `
  -Uri http://127.0.0.1:8000/api/backtest-lab/analyze `
  -Form @{
    file = Get-Item "C:\Users\23027\Documents\quantcouch\quantcoach\frontend\public\samples\backtest_lab_sample.csv"
    factor_name = "momentum_1d"
    momentum_window = "1"
    forward_horizon = "1"
    group_count = "3"
    transaction_cost = "0.001"
  }
```

The response includes:

- `experiment`
- `data_profile`
- `group_returns`
- `spread_metrics`
- `daily_group_returns`
- `preview_rows`
- `explanations`
- `risks`
- `next_steps`

## Test Sensitivity Lab

`POST /api/sensitivity-lab/analyze` accepts `multipart/form-data`:

- `file`: CSV file
- `momentum_windows`: default `1,2,3`
- `group_counts`: default `2,3,5`
- `transaction_costs`: default `0,0.001,0.003`
- `forward_horizon`: default `1`

PowerShell example:

```powershell
Invoke-RestMethod `
  -Method Post `
  -Uri http://127.0.0.1:8000/api/sensitivity-lab/analyze `
  -Form @{
    file = Get-Item "C:\Users\23027\Documents\quantcouch\quantcoach\frontend\public\samples\backtest_lab_sample.csv"
    momentum_windows = "1,2,3"
    group_counts = "2,3,5"
    transaction_costs = "0,0.001,0.003"
    forward_horizon = "1"
  }
```

The response includes:

- `experiment`
- `data_profile`
- `results`
- `summary_metrics`
- `explanations`
- `risks`
- `next_steps`

## Test OOS Lab

`POST /api/oos-lab/analyze` accepts `multipart/form-data`:

- `file`: CSV file
- `train_ratio`: default `0.6`
- `momentum_windows`: default `1,2,3`
- `group_count`: default `3`
- `transaction_cost`: default `0.001`
- `forward_horizon`: default `1`

PowerShell example:

```powershell
Invoke-RestMethod `
  -Method Post `
  -Uri http://127.0.0.1:8000/api/oos-lab/analyze `
  -Form @{
    file = Get-Item "C:\Users\23027\Documents\quantcouch\quantcoach\frontend\public\samples\oos_lab_sample.csv"
    train_ratio = "0.6"
    momentum_windows = "1,2,3"
    group_count = "3"
    transaction_cost = "0.001"
    forward_horizon = "1"
  }
```

The response includes:

- `experiment`
- `data_profile`
- `train_results`
- `selected_parameter`
- `test_result`
- `generalization`
- `explanations`
- `risks`
- `next_steps`

## Test Coach Explain

`POST /api/coach/explain` accepts JSON:

- `source_type`: `factor_lab`, `backtest_lab`, `sensitivity_lab`, `oos_lab`, `data_audit`, `workspace`, or `interview`
- `user_prompt`: optional original user prompt
- `payload`: existing result JSON to explain
- `mode`: `learning`, `interview`, or `risk_review`

PowerShell example:

```powershell
Invoke-RestMethod `
  -Method Post `
  -Uri http://127.0.0.1:8000/api/coach/explain `
  -ContentType "application/json" `
  -Body '{"source_type":"factor_lab","mode":"learning","payload":{"metrics":{"ic_mean":0.12,"rank_ic_mean":0.2}}}'
```

The response includes:

- `provider`
- `executive_summary`
- `learning_explanation`
- `risk_review`
- `interview_answer`
- `next_steps`
- `disclaimer`

## Run Tests

```powershell
pytest
```

## Current Boundaries

- No OpenAI or external LLM integration yet.
- Factor Lab parses CSV for a minimal factor calculation only.
- Backtest Lab parses CSV for a minimal grouped-return calculation only.
- Sensitivity Lab parses CSV for a minimal parameter scan only.
- OOS Lab parses CSV for a simplified train/test validation demo only.
- Coach Explain only explains existing payloads and never recalculates lab metrics.
- No full backtest engine, trading execution, realistic slippage, liquidity model, or investment advice.
- No database, login, or progress persistence yet.
- Rule templates are deterministic and intentionally transparent for MVP validation.
