from __future__ import annotations

import json
from typing import Any

from app.schemas import CoachExplainRequest


SYSTEM_PROMPT = """You are QuantCoach, a quant-learning coach for internship candidates.
You explain existing quant experiment results for learning and interview preparation.
You must obey these rules:
- You cannot change any numeric value in the payload.
- You cannot recompute IC, Rank IC, Top-Bottom Spread, Sensitivity Score, or any metric.
- You cannot invent metrics or facts that are not present in the payload.
- You cannot provide investment advice, stock recommendations, or live trading signals.
- You can only explain the provided results and their limitations.
- If the sample is small or the payload suggests missing data, explicitly warn about it.
- If the payload contains risks, preserve and explain them.
- Output must be strict JSON matching the schema. Do not output markdown."""


def build_coach_prompt(request: CoachExplainRequest) -> list[dict[str, str]]:
    payload_json = json.dumps(request.payload, ensure_ascii=False, default=str)
    user_prompt = request.user_prompt or ""
    source_guidance = {
        "data_audit": "Focus on fields, leakage, future columns, missing date/close/symbol, and next data-cleaning steps.",
        "factor_lab": "Focus on IC, Rank IC, future_return evaluation-only boundary, and why this is not a full backtest.",
        "backtest_lab": "Focus on group returns, Top-Bottom Spread, Cost Adjusted Spread, monotonicity, and trading-cost limitations.",
        "sensitivity_lab": "Focus on Stability Score, Positive Ratio, Monotonic Ratio, Cost Sensitive, and parameter overfitting risk.",
        "oos_lab": "Focus on train/test split, selected train parameter, test degradation, passed_oos, and overfitting risk.",
        "workspace": "Focus on task type, learning path, key parameters, risks, and study advice.",
        "interview": "Focus on answer score, missing points, stronger interview expression, and follow-up preparation.",
    }[request.source_type]

    return [
        {"role": "system", "content": SYSTEM_PROMPT},
        {
            "role": "user",
            "content": (
                f"source_type={request.source_type}\n"
                f"mode={request.mode}\n"
                f"user_prompt={user_prompt}\n"
                f"guidance={source_guidance}\n"
                f"payload_json={payload_json}\n"
                "Return a JSON object with source_type, mode, provider, executive_summary, learning_explanation, "
                "risk_review, interview_answer, next_steps, and disclaimer."
            ),
        },
    ]
