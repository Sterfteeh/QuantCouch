# QuantCoach Product PRD

## Product Positioning

QuantCoach is a learning-oriented Agent workspace for students preparing for quant research, quant development, financial engineering, and data science internships.

It is not a plain code generator. It helps users understand quant problems through structured decomposition, key parameters, risk prompts, mindmaps, interview follow-ups, answer practice, and learning summaries.

## Target Users

- Students preparing for quant internship written tests and interviews.
- Learners who know some Python but do not yet understand systematic quant research workflows.
- Candidates who can run code but struggle to explain strategy logic, IC, backtests, slippage, overfitting, and risk.

## Core Scenarios

### Workspace Training

User submits a prompt such as:

```text
Design a factor from daily stock data and backtest whether it is effective.
```

QuantCoach returns:

- Problem type
- Knowledge points
- Learning route
- Key parameters
- Risk warnings
- Mindmap data
- Interview follow-up questions
- Study summary

### Interview Defense Mode

User submits a quant project or written-test prompt. QuantCoach generates interview questions from the existing `/api/analyze` response, lets the user practice an answer, and produces a transparent mock score:

- Total score
- Coverage score
- Clarity score
- Risk awareness score
- Covered points
- Missing points
- Feedback
- Improved answer

### Progress Dashboard

User completes workspace analyses and interview answer scoring. QuantCoach stores the training events in browser localStorage and turns them into a lightweight learning profile:

- Total sessions
- Interview sessions
- Workspace sessions
- Average interview score
- Coverage, clarity, and risk-awareness dimensions
- Common missing points
- Common strategy risks
- Weak-area inference
- Recommended next prompts

### Data Audit Lab

User uploads a CSV in the browser. QuantCoach previews the first rows, identifies quant-relevant fields, flags data leakage and backtest-readiness issues, and saves the audit as a training-history event.

The first version is a frontend-only training flow:

- No raw CSV upload to the backend.
- No database storage.
- No real backtest.
- No LLM field interpretation.
- Up to the first 100 rows are parsed for preview and field recognition.

### Factor Lab

User uploads a CSV with `date`, `symbol`, and `close`, or uses a bundled sample file. QuantCoach runs a minimal backend factor evaluation demo:

- Compute a 1-day momentum factor.
- Compute future 1-day return for evaluation.
- Compute cross-sectional IC and Rank IC by date.
- Show metric cards, IC series, calculated rows, explanations, risk prompts, and next steps.
- Save the experiment into local training history as `source=factor_lab`.

This is not a full backtest and does not produce trades, positions, transaction-cost estimates, or investment advice.

### Backtest Lab

User uploads a CSV with `date`, `symbol`, and `close`, or uses a bundled sample file. QuantCoach runs a minimal quantile backtest teaching demo:

- Compute a momentum factor.
- Compute future return for evaluation.
- Group assets by factor value per date.
- Show group mean forward returns.
- Show top-bottom spread and simplified cost-adjusted spread.
- Explain monotonicity, transaction-cost sensitivity, and future-function boundaries.
- Save the experiment into local training history as `source=backtest_lab`.

This is not a full trading system and does not model real orders, positions, slippage, liquidity constraints, or investment advice.

### Sensitivity Lab

User uploads a CSV with `date`, `symbol`, and `close`, or uses the bundled Backtest Lab sample file. QuantCoach scans a small parameter grid:

- Momentum windows.
- Quantile group counts.
- Transaction-cost assumptions.
- Forward-return horizon.

The page teaches whether a grouped-return result is stable across nearby assumptions or only attractive under one parameter combination.

The first version shows:

- Stability Score.
- Positive Ratio.
- Monotonic Ratio.
- Cost Sensitive flag.
- Best and worst parameter combinations.
- Results table.
- Parameter overfitting and cost-sensitivity risks.
- Local training-history save as `source=sensitivity_lab`.

This is not sample-out validation and does not model real slippage, liquidity, order execution, or investment advice.

### Out-of-Sample Lab

User uploads a CSV with `date`, `symbol`, and `close`, or uses the bundled OOS sample file. QuantCoach runs a minimal train/test validation demo:

- Split unique dates into train and test periods.
- Scan momentum windows on the train period only.
- Select the train parameter with the highest cost-adjusted spread.
- Evaluate the same selected parameter on the test period.
- Show train vs test cost-adjusted spread, degradation, passed_oos, and overfitting risk.
- Explain why the test period must not be used for parameter tuning.
- Save the experiment into local training history as `source=oos_lab`.
- Support Coach Explain for interview framing and risk review.

This is not a full trading system, not rolling-window validation, and does not model real slippage, liquidity, order execution, or investment advice.

### Coach Explain

After a lab run, the user can request a structured explanation of the existing result. QuantCoach explains:

- What the result means.
- What cannot be over-interpreted.
- How to express the result in an interview.
- Main risks and mitigations.
- Next learning steps.

Coach Explain is explanation-only. It does not recalculate metrics, change payload values, recommend stocks, or produce trading signals. The first version uses deterministic fallback templates by default and can optionally call OpenAI when configured.

## MVP Scope

- FastAPI backend.
- Rule-engine mock Agent output.
- Stable `/api/health` and `/api/analyze` contracts.
- Next.js frontend with home page, workspace, and interview defense mode.
- Local `/progress` learning profile dashboard.
- Local `/data-audit` CSV field audit lab.
- Backend `/api/factor-lab/analyze` minimal factor-evaluation API.
- Frontend `/factor-lab` minimal factor experiment page.
- Backend `/api/backtest-lab/analyze` minimal quantile backtest API.
- Frontend `/backtest-lab` grouped-return teaching page.
- Backend `/api/sensitivity-lab/analyze` minimal parameter-sensitivity API.
- Frontend `/sensitivity-lab` robustness teaching page.
- Backend `/api/oos-lab/analyze` minimal sample-out validation API.
- Frontend `/oos-lab` train/test validation teaching page.
- Backend `/api/coach/explain` structured explanation API.
- Frontend Coach explanation panel for Factor Lab, Backtest Lab, Sensitivity Lab, and OOS Lab.
- React Flow mindmap.
- Rule-template interview scoring.
- Browser localStorage training history with key `quantcoach_training_history_v1`.

## Non-Goals For Phase 1

- User login.
- Paid features.
- Real trading.
- Stock recommendations.
- Live trading APIs.
- Complex multi-agent orchestration.
- Real LLM integration.
- Full backtest engine.
- Voice interview or speech recognition.
- Backend database, login, account profile, or cross-device learning sync.
- Server-side CSV storage or full-data profiling.
- Full factor backtest, transaction-cost simulation, portfolio construction, or live trading.
- Realistic order execution, liquidity constraints, or production-grade quantile backtesting.
- Formal sample-out validation, walk-forward testing, or production-grade parameter optimization.
- Production-grade sample-out validation, walk-forward testing, or parameter optimization.
- LLM-based numerical computation or investment advice.

## Roadmap

1. Add rolling-window validation and richer sample-out diagnostics.
2. Connect Coach Explain to Data Audit and Workspace.
3. Add semantic answer scoring and automatic assessment.
4. Add backend data audit service for full CSV profiling.
5. Add backend database persistence for training history.
