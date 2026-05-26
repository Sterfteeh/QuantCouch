from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def test_health_returns_service_status() -> None:
    response = client.get("/api/health")

    assert response.status_code == 200
    assert response.json() == {
        "status": "ok",
        "service": "quantcoach-backend",
    }


def test_analyze_returns_required_sections() -> None:
    response = client.post(
        "/api/analyze",
        json={
            "user_input": "给定股票日频数据，设计一个因子并回测，评价它是否有效。",
            "mode": "intern_training",
        },
    )

    assert response.status_code == 200
    data = response.json()

    required_keys = {
        "problem_card",
        "knowledge_points",
        "learning_steps",
        "parameters",
        "risks",
        "mindmap",
        "interview_questions",
        "study_summary",
    }
    assert required_keys.issubset(data.keys())
    assert data["problem_card"]["task_type"] == "factor_research"
    assert data["problem_card"]["title"] == "因子研究题"
    assert len(data["learning_steps"]) >= 4
    assert len(data["mindmap"]["nodes"]) >= 3
    assert len(data["mindmap"]["edges"]) >= 2
    assert any(risk["level"] == "BLOCKER" for risk in data["risks"])
    assert any(parameter["name"] == "lookback_window" for parameter in data["parameters"])
    assert data["interview_questions"][0]["expected_answer_points"]
