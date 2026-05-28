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

## POST /api/factor-lab/analyze

Runs a minimal factor-evaluation demo from a CSV file. This endpoint does not change the `/api/analyze` contract.

### Request

Content type:

```text
multipart/form-data
```

Fields:

- `file`: CSV file. Required.
- `factor_name`: string. Default `momentum_1d`.
- `momentum_window`: integer. Default `1`.
- `forward_horizon`: integer. Default `1`.

Required CSV columns after lowercasing and stripping field names:

```text
date, symbol, close
```

### Response Shape

```json
{
  "experiment": {
    "factor_name": "momentum_1d",
    "momentum_window": 1,
    "forward_horizon": 1,
    "task_type": "factor_lab",
    "summary": "..."
  },
  "data_profile": {
    "rows": 12,
    "columns": ["date", "symbol", "close", "volume", "return_1d", "factor", "future_return"],
    "date_column": "date",
    "symbol_column": "symbol",
    "price_column": "close",
    "start_date": "2024-01-01",
    "end_date": "2024-01-04",
    "asset_count": 3
  },
  "metrics": {
    "ic_mean": 0.123456,
    "rank_ic_mean": 0.2,
    "ic_valid_dates": 2,
    "sample_rows_after_calculation": 6
  },
  "ic_series": [
    {
      "date": "2024-01-02",
      "ic": 0.12,
      "rank_ic": 0.5
    }
  ],
  "preview_rows": [
    {
      "date": "2024-01-02",
      "symbol": "AAA",
      "close": 10.2,
      "factor": 0.02,
      "future_return": -0.009804
    }
  ],
  "explanations": [
    {
      "title": "IC 是什么",
      "content": "..."
    }
  ],
  "risks": [
    {
      "level": "WARNING",
      "title": "future_return 只能用于评价",
      "description": "未来收益不能作为建仓信号，否则构成未来函数。"
    }
  ],
  "next_steps": ["尝试更长窗口 momentum_5d"]
}
```

### Calculation Notes

- `return_1d = close / close.shift(momentum_window) - 1`, grouped by `symbol`.
- `factor = return_1d`.
- `future_return = close.shift(-forward_horizon) / close - 1`, grouped by `symbol`.
- IC is the per-date cross-sectional correlation of `factor` and `future_return`.
- Rank IC is the same correlation after ranking both vectors.
- Dates with fewer than 2 valid assets are skipped.
- `future_return` is only for evaluation and must not be used as a signal.

### Error Cases

Missing required columns return HTTP 400 with a message naming the missing fields.

## POST /api/coach/explain

Explains an existing QuantCoach result for learning, risk review, and interview expression. This endpoint does not calculate metrics and does not modify the payload.

### Request

```json
{
  "source_type": "factor_lab",
  "user_prompt": "Optional original prompt",
  "payload": {},
  "mode": "learning"
}
```

Fields:

- `source_type`: `factor_lab`, `backtest_lab`, `sensitivity_lab`, `oos_lab`, `data_audit`, `workspace`, or `interview`.
- `user_prompt`: optional string.
- `payload`: existing result JSON.
- `mode`: `learning`, `interview`, or `risk_review`.

### Response Shape

```json
{
  "source_type": "factor_lab",
  "mode": "learning",
  "provider": "fallback",
  "executive_summary": "...",
  "learning_explanation": [
    {
      "title": "...",
      "content": "..."
    }
  ],
  "risk_review": [
    {
      "level": "WARNING",
      "title": "...",
      "explanation": "...",
      "mitigation": "..."
    }
  ],
  "interview_answer": {
    "short_answer": "...",
    "structured_answer": "...",
    "possible_followups": ["..."],
    "weak_points_to_prepare": ["..."]
  },
  "next_steps": ["..."],
  "disclaimer": "..."
}
```

### Provider Behavior

- `provider=fallback`: deterministic template explanation.
- `provider=openai`: OpenAI-assisted explanation when `COACH_LLM_PROVIDER=openai` and `OPENAI_API_KEY` is configured.
- If OpenAI is not configured, fails, or returns invalid schema, the service falls back to `provider=fallback`.

### Safety Notes

- The Coach prompt instructs the LLM not to change payload values.
- The LLM must not recompute IC, Rank IC, Top-Bottom Spread, Sensitivity Score, or other metrics.
- The LLM must not invent unprovided metrics.
- The LLM must not provide investment advice, stock recommendations, or live trading signals.
- Tests use fallback and do not call the external OpenAI API.

## POST /api/backtest-lab/analyze

Runs a minimal quantile backtest teaching demo from a CSV file. This endpoint does not change the `/api/analyze` contract and is not a full trading backtest.

### Request

Content type:

```text
multipart/form-data
```

Fields:

- `file`: CSV file. Required.
- `factor_name`: string. Default `momentum_1d`.
- `momentum_window`: integer. Default `1`.
- `forward_horizon`: integer. Default `1`.
- `group_count`: integer. Default `3`.
- `transaction_cost`: number. Default `0.001`.

Required CSV columns after lowercasing and stripping field names:

```text
date, symbol, close
```

### Response Shape

```json
{
  "experiment": {
    "task_type": "backtest_lab",
    "factor_name": "momentum_1d",
    "momentum_window": 1,
    "forward_horizon": 1,
    "group_count": 3,
    "transaction_cost": 0.001,
    "summary": "..."
  },
  "data_profile": {
    "rows": 30,
    "columns": ["date", "symbol", "close", "volume", "factor", "future_return"],
    "date_column": "date",
    "symbol_column": "symbol",
    "price_column": "close",
    "start_date": "2024-01-01",
    "end_date": "2024-01-06",
    "asset_count": 5
  },
  "group_returns": [
    {
      "group": "G1_low",
      "mean_forward_return": 0.001,
      "count": 10
    }
  ],
  "spread_metrics": {
    "top_group": "G3_high",
    "bottom_group": "G1_low",
    "top_mean_return": 0.003,
    "bottom_mean_return": 0.001,
    "top_bottom_spread": 0.002,
    "cost_adjusted_spread": 0.0,
    "is_monotonic": true
  },
  "daily_group_returns": [
    {
      "date": "2024-01-03",
      "G1_low": 0.001,
      "G2_mid": 0.002,
      "G3_high": 0.003,
      "top_bottom": 0.002
    }
  ],
  "preview_rows": [
    {
      "date": "2024-01-03",
      "symbol": "AAA",
      "close": 10.1,
      "factor": -0.009804,
      "future_return": 0.029703,
      "group": "G1_low"
    }
  ],
  "explanations": [
    {
      "title": "什么是分组回测",
      "content": "..."
    }
  ],
  "risks": [
    {
      "level": "WARNING",
      "title": "分组回测不是完整交易回测",
      "description": "..."
    }
  ],
  "next_steps": ["加入调仓频率和持仓权重"]
}
```

### Calculation Notes

- `factor = close / close.shift(momentum_window) - 1`, grouped by `symbol`.
- `future_return = close.shift(-forward_horizon) / close - 1`, grouped by `symbol`.
- Each valid date is grouped by factor value into `G1_low ... G{n}_high`.
- Dates with fewer valid assets than `group_count` are skipped.
- `top_bottom_spread = top_mean_return - bottom_mean_return`.
- `cost_adjusted_spread = top_bottom_spread - 2 * transaction_cost`.
- `is_monotonic` checks whether group mean returns are nondecreasing from low to high.
- `future_return` is only for evaluation and must not be used as a signal.

### Error Cases

Missing required columns return HTTP 400 with a message naming the missing fields. Invalid non-positive windows, `group_count < 2`, or negative transaction costs also return HTTP 400.

## POST /api/sensitivity-lab/analyze

Runs a minimal parameter sensitivity teaching demo from a CSV file. This endpoint does not change the `/api/analyze` contract and is not sample-out validation or a production optimizer.

### Request

Content type:

```text
multipart/form-data
```

Fields:

- `file`: CSV file. Required.
- `momentum_windows`: comma-separated integers. Default `1,2,3`.
- `group_counts`: comma-separated integers. Default `2,3,5`.
- `transaction_costs`: comma-separated numbers. Default `0,0.001,0.003`.
- `forward_horizon`: integer. Default `1`.

Required CSV columns after lowercasing and stripping field names:

```text
date, symbol, close
```

### Response Shape

```json
{
  "experiment": {
    "task_type": "sensitivity_lab",
    "factor_name": "momentum",
    "momentum_windows": [1, 2, 3],
    "group_counts": [2, 3, 5],
    "transaction_costs": [0, 0.001, 0.003],
    "forward_horizon": 1,
    "summary": "..."
  },
  "data_profile": {
    "rows": 30,
    "columns": ["date", "symbol", "close", "volume"],
    "start_date": "2024-01-01",
    "end_date": "2024-01-06",
    "asset_count": 5
  },
  "results": [
    {
      "momentum_window": 1,
      "group_count": 3,
      "transaction_cost": 0.001,
      "top_bottom_spread": 0.002,
      "cost_adjusted_spread": 0.0,
      "is_monotonic": true,
      "valid_dates": 3,
      "valid_rows": 20
    }
  ],
  "summary_metrics": {
    "best_by_cost_adjusted_spread": {},
    "worst_by_cost_adjusted_spread": {},
    "positive_ratio": 0.66,
    "monotonic_ratio": 0.5,
    "cost_sensitive": true,
    "stability_score": 62
  },
  "explanations": [
    {
      "title": "什么是参数敏感性",
      "content": "..."
    }
  ],
  "risks": [
    {
      "level": "WARNING",
      "title": "参数过拟合风险",
      "description": "如果只有某一个参数组合表现好，可能说明策略不稳健，需要样本外验证。"
    }
  ],
  "next_steps": ["尝试更长样本区间"]
}
```

### Calculation Notes

- Each `momentum_window * group_count * transaction_cost` combination runs the same simplified grouped-return calculation as Backtest Lab.
- `positive_ratio` is the share of valid combinations where `cost_adjusted_spread > 0`.
- `monotonic_ratio` is the share of combinations where group returns are nondecreasing from low to high.
- `cost_sensitive` is true when, for the same window and group count, cost-adjusted spread drops by more than `0.002` from zero-cost to highest-cost assumptions.
- `stability_score` starts at 100, then subtracts:
  - 30 if `positive_ratio < 0.5`
  - 25 if `monotonic_ratio < 0.5`
  - 20 if `cost_sensitive=true`
  - 25 if more than half of combinations have `valid_dates=0`
- Missing required columns return HTTP 400 with a message naming the missing fields.

## POST /api/oos-lab/analyze

Runs a minimal out-of-sample validation teaching demo from a CSV file. This endpoint does not change the `/api/analyze`, Factor Lab, Backtest Lab, or Sensitivity Lab contracts.

### Request

Content type:

```text
multipart/form-data
```

Fields:

- `file`: CSV file. Required.
- `train_ratio`: number between 0 and 1. Default `0.6`.
- `momentum_windows`: comma-separated integers. Default `1,2,3`.
- `group_count`: integer. Default `3`.
- `transaction_cost`: number. Default `0.001`.
- `forward_horizon`: integer. Default `1`.

Required CSV columns after lowercasing and stripping field names:

```text
date, symbol, close
```

### Response Shape

```json
{
  "experiment": {
    "task_type": "oos_lab",
    "train_ratio": 0.6,
    "momentum_windows": [1, 2, 3],
    "group_count": 3,
    "transaction_cost": 0.001,
    "forward_horizon": 1,
    "summary": "..."
  },
  "data_profile": {
    "rows": 50,
    "columns": ["date", "symbol", "close", "volume"],
    "start_date": "2024-01-01",
    "end_date": "2024-01-10",
    "asset_count": 5,
    "train_start": "2024-01-01",
    "train_end": "2024-01-06",
    "test_start": "2024-01-07",
    "test_end": "2024-01-10"
  },
  "train_results": [
    {
      "momentum_window": 1,
      "top_bottom_spread": 0.002,
      "cost_adjusted_spread": 0.0,
      "is_monotonic": true,
      "valid_dates": 3
    }
  ],
  "selected_parameter": {
    "momentum_window": 1,
    "selection_metric": "train_cost_adjusted_spread",
    "reason": "Selected by highest train cost-adjusted spread"
  },
  "test_result": {
    "momentum_window": 1,
    "top_bottom_spread": 0.001,
    "cost_adjusted_spread": -0.001,
    "is_monotonic": false,
    "valid_dates": 2
  },
  "generalization": {
    "train_cost_adjusted_spread": 0.002,
    "test_cost_adjusted_spread": -0.001,
    "degradation": 0.003,
    "degradation_ratio": 1.5,
    "passed_oos": false,
    "overfitting_risk": "high"
  },
  "explanations": [
    {
      "title": "什么是样本外验证",
      "content": "..."
    }
  ],
  "risks": [
    {
      "level": "WARNING",
      "title": "样本外退化风险",
      "description": "训练期表现好但测试期下降，可能说明参数对历史样本过拟合。"
    }
  ],
  "next_steps": ["尝试滚动窗口验证"]
}
```

### Calculation Notes

- Unique dates are sorted and split into train and test sets by `train_ratio`.
- Each `momentum_window` is evaluated only on the train period.
- The selected parameter is the train result with the highest `cost_adjusted_spread`.
- The same selected parameter is evaluated once on the test period.
- `degradation = train_cost_adjusted_spread - test_cost_adjusted_spread`.
- `degradation_ratio = degradation / abs(train_cost_adjusted_spread)` with zero-division protection.
- `passed_oos = test_cost_adjusted_spread > 0 and test is_monotonic`.
- `overfitting_risk` is `high`, `medium`, or `low` based on train/test degradation.
- This is not rolling-window validation or a full trading backtest.
- Missing required columns, invalid parameters, or fewer than 4 unique dates return HTTP 400.
