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

## MVP Scope

- FastAPI backend.
- Rule-engine mock Agent output.
- Stable `/api/health` and `/api/analyze` contracts.
- Next.js frontend with home page, workspace, and interview defense mode.
- React Flow mindmap.
- Rule-template interview scoring.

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
- Persistent user learning profile.

## Roadmap

1. Add localStorage-based training history.
2. Build `/progress` learning profile from local mock history.
3. Add CSV upload mock flow and data-field inspection.
4. Integrate LLM generation behind the stable response contract.
5. Add semantic answer scoring and automatic assessment.
