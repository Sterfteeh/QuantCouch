from __future__ import annotations

import os

from app.schemas import CoachExplainRequest, CoachExplainResponse
from app.services.coach_fallback import build_fallback_explanation
from app.services.coach_prompt_builder import build_coach_prompt


def _should_use_openai() -> bool:
    provider = os.getenv("COACH_LLM_PROVIDER", "none").strip().lower()
    api_key = os.getenv("OPENAI_API_KEY", "").strip()
    return provider == "openai" and bool(api_key)


def _openai_explanation(request: CoachExplainRequest) -> CoachExplainResponse:
    # Lazy import keeps fallback-only environments and tests independent from network/API setup.
    from openai import OpenAI

    client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
    response = client.responses.parse(
        model=os.getenv("COACH_LLM_MODEL", "gpt-4.1-mini"),
        input=build_coach_prompt(request),
        text_format=CoachExplainResponse,
    )
    parsed = response.output_parsed
    if not isinstance(parsed, CoachExplainResponse):
        raise ValueError("OpenAI response did not parse into CoachExplainResponse.")
    return parsed.model_copy(update={"source_type": request.source_type, "mode": request.mode, "provider": "openai"})


def explain_with_coach(request: CoachExplainRequest) -> CoachExplainResponse:
    if not _should_use_openai():
        return build_fallback_explanation(request.source_type, request.mode, request.payload)

    try:
        return _openai_explanation(request)
    except Exception:
        return build_fallback_explanation(request.source_type, request.mode, request.payload)
