from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def post_explain(source_type: str, payload: dict | None = None, mode: str = "learning"):
    return client.post(
        "/api/coach/explain",
        json={
            "source_type": source_type,
            "mode": mode,
            "payload": payload or {},
            "user_prompt": "Explain this result for interview training.",
        },
    )


def test_coach_explain_fallback_returns_200(monkeypatch):
    monkeypatch.delenv("OPENAI_API_KEY", raising=False)
    monkeypatch.setenv("COACH_LLM_PROVIDER", "none")

    response = post_explain("factor_lab")

    assert response.status_code == 200
    assert response.json()["provider"] == "fallback"


def test_coach_factor_lab_returns_required_sections(monkeypatch):
    monkeypatch.delenv("OPENAI_API_KEY", raising=False)
    response = post_explain(
        "factor_lab",
        {
            "metrics": {"ic_mean": 0.12, "rank_ic_mean": 0.2},
            "risks": [{"level": "WARNING", "title": "future_return 只能用于评价", "description": "未来收益不能作为信号。"}],
        },
    )

    assert response.status_code == 200
    body = response.json()
    assert body["executive_summary"]
    assert body["risk_review"]
    assert body["interview_answer"]["short_answer"]


def test_coach_backtest_lab_mentions_top_bottom(monkeypatch):
    monkeypatch.delenv("OPENAI_API_KEY", raising=False)
    response = post_explain(
        "backtest_lab",
        {"spread_metrics": {"top_bottom_spread": 0.002, "cost_adjusted_spread": 0.0, "is_monotonic": True}},
    )

    assert response.status_code == 200
    text = response.text
    assert "Top-Bottom" in text or "top-bottom" in text


def test_coach_sensitivity_lab_mentions_parameter_overfitting(monkeypatch):
    monkeypatch.delenv("OPENAI_API_KEY", raising=False)
    response = post_explain("sensitivity_lab", {"summary_metrics": {"stability_score": 62}})

    assert response.status_code == 200
    assert "参数过拟合" in response.text


def test_coach_oos_lab_mentions_out_of_sample(monkeypatch):
    monkeypatch.delenv("OPENAI_API_KEY", raising=False)
    response = post_explain(
        "oos_lab",
        {
            "selected_parameter": {"momentum_window": 1},
            "generalization": {"passed_oos": False, "overfitting_risk": "high"},
        },
    )

    assert response.status_code == 200
    assert response.json()["source_type"] == "oos_lab"
    assert "out-of-sample" in response.text.lower() or "oos" in response.text.lower()


def test_coach_without_api_key_uses_fallback(monkeypatch):
    monkeypatch.delenv("OPENAI_API_KEY", raising=False)
    monkeypatch.setenv("COACH_LLM_PROVIDER", "openai")

    response = post_explain("workspace")

    assert response.status_code == 200
    assert response.json()["provider"] == "fallback"


def test_coach_empty_payload_does_not_crash(monkeypatch):
    monkeypatch.delenv("OPENAI_API_KEY", raising=False)

    response = post_explain("data_audit", {})

    assert response.status_code == 200
    assert response.json()["executive_summary"]


def test_coach_invalid_source_type_returns_422():
    response = post_explain("unknown")

    assert response.status_code == 422


def test_coach_output_contains_disclaimer(monkeypatch):
    monkeypatch.delenv("OPENAI_API_KEY", raising=False)

    response = post_explain("interview", {"missingPoints": ["IC", "交易成本"]})

    assert response.status_code == 200
    assert "disclaimer" in response.json()
    assert "不提供投资建议" in response.json()["disclaimer"]


def test_coach_tests_do_not_call_openai_when_provider_none(monkeypatch):
    monkeypatch.setenv("OPENAI_API_KEY", "fake-key")
    monkeypatch.setenv("COACH_LLM_PROVIDER", "none")

    response = post_explain("sensitivity_lab")

    assert response.status_code == 200
    assert response.json()["provider"] == "fallback"
