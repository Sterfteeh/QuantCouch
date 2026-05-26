# QuantCoach API Contract

Base URL for local development:

```text
http://127.0.0.1:8000
```

## GET /api/health

Checks whether the backend service is available.

### Response

```json
{
  "status": "ok",
  "service": "quantcoach-backend"
}
```

## POST /api/analyze

Analyzes a quant problem or strategy idea and returns a structured training plan.

### Request

```json
{
  "user_input": "Design a factor from daily stock data and backtest whether it is effective.",
  "mode": "intern_training"
}
```

### Response Shape

```json
{
  "problem_card": {
    "title": "因子研究题",
    "task_type": "factor_research",
    "difficulty": "intermediate",
    "summary": "...",
    "core_goal": "...",
    "expected_deliverables": ["数据检查", "因子构造", "IC检验", "分组回测", "风险分析"]
  },
  "knowledge_points": [
    {
      "name": "IC",
      "level": "core",
      "plain_explanation": "...",
      "formula": "IC_t = corr(factor_t, future_return_{t+1})",
      "common_mistakes": ["..."]
    }
  ],
  "learning_steps": [
    {
      "id": "step_1",
      "title": "...",
      "description": "...",
      "why_it_matters": "...",
      "output": "Problem Card",
      "status": "ready"
    }
  ],
  "parameters": [
    {
      "name": "lookback_window",
      "value": "20",
      "meaning": "...",
      "risk": "..."
    }
  ],
  "risks": [
    {
      "level": "BLOCKER",
      "title": "未来函数风险",
      "description": "...",
      "mitigation": "..."
    }
  ],
  "mindmap": {
    "nodes": [
      {
        "id": "root",
        "label": "因子研究题",
        "type": "root",
        "description": "..."
      }
    ],
    "edges": [
      {
        "id": "e-root-data",
        "source": "root",
        "target": "data"
      }
    ]
  },
  "interview_questions": [
    {
      "question": "...",
      "expected_answer_points": ["IC", "Rank IC", "分组单调性", "样本外验证", "交易成本"],
      "difficulty": "medium"
    }
  ],
  "study_summary": {
    "what_user_should_learn": ["..."],
    "next_recommended_topic": "..."
  }
}
```

## Field Notes

- `problem_card.task_type`: rule-engine classification result.
- `learning_steps.status`: first version always returns `ready`.
- `mindmap.nodes`: designed for React Flow rendering in the frontend.
- `mindmap.nodes.description`: optional helper text for node-click details.
- `risks.level`: `BLOCKER`, `WARNING`, or `INFO`.
- `mode`: accepted by the API but not yet used for branching.

## Current Task-Type Rules

- Contains factor keywords such as `因子`, `IC`, `Rank IC`, or `分组回测`: `factor_research`
- Contains ML keywords such as `LightGBM`, `机器学习`, `预测收益`, or `特征`: `ml_prediction`
- Contains pair trading keywords such as `配对`, `价差`, `z-score`, or `协整`: `pair_trading`
- Contains timing/backtest keywords such as `均线`, `择时`, `买入`, `卖出`, or `回测`: `timing_backtest`
- Otherwise: `general_quant_training`

More specific task keywords are evaluated before the broad `回测` fallback, so `LightGBM 预测收益并回测` remains `ml_prediction`.
