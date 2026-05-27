from io import BytesIO

from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


SAMPLE_CSV = """date,symbol,close,volume
2024-01-01,AAA,10.0,100000
2024-01-02,AAA,10.2,120000
2024-01-03,AAA,10.1,110000
2024-01-04,AAA,10.4,130000
2024-01-05,AAA,10.6,125000
2024-01-06,AAA,10.7,128000
2024-01-01,BBB,20.0,90000
2024-01-02,BBB,20.3,95000
2024-01-03,BBB,20.1,97000
2024-01-04,BBB,20.5,99000
2024-01-05,BBB,20.7,100000
2024-01-06,BBB,20.6,98000
2024-01-01,CCC,15.0,80000
2024-01-02,CCC,14.8,85000
2024-01-03,CCC,15.2,87000
2024-01-04,CCC,15.4,88000
2024-01-05,CCC,15.3,90000
2024-01-06,CCC,15.6,93000
2024-01-01,DDD,8.0,70000
2024-01-02,DDD,8.1,72000
2024-01-03,DDD,8.3,75000
2024-01-04,DDD,8.2,73000
2024-01-05,DDD,8.4,76000
2024-01-06,DDD,8.6,79000
2024-01-01,EEE,30.0,60000
2024-01-02,EEE,29.8,62000
2024-01-03,EEE,30.1,64000
2024-01-04,EEE,30.4,66000
2024-01-05,EEE,30.2,65000
2024-01-06,EEE,30.5,67000
"""


def post_csv(
    csv_text: str,
    momentum_windows: str = "1,2",
    group_counts: str = "2,3",
    transaction_costs: str = "0,0.001",
):
    return client.post(
        "/api/sensitivity-lab/analyze",
        files={"file": ("sample.csv", BytesIO(csv_text.encode("utf-8")), "text/csv")},
        data={
            "momentum_windows": momentum_windows,
            "group_counts": group_counts,
            "transaction_costs": transaction_costs,
            "forward_horizon": "1",
        },
    )


def test_sensitivity_lab_sample_csv_returns_200():
    response = post_csv(SAMPLE_CSV)

    assert response.status_code == 200
    body = response.json()
    assert body["experiment"]["task_type"] == "sensitivity_lab"
    assert body["data_profile"]["asset_count"] == 5


def test_sensitivity_lab_missing_date_returns_400():
    response = post_csv("symbol,close\nAAA,10\n")

    assert response.status_code == 400
    assert "date" in response.json()["detail"]


def test_sensitivity_lab_missing_symbol_returns_400():
    response = post_csv("date,close\n2024-01-01,10\n")

    assert response.status_code == 400
    assert "symbol" in response.json()["detail"]


def test_sensitivity_lab_missing_close_returns_400():
    response = post_csv("date,symbol\n2024-01-01,AAA\n")

    assert response.status_code == 400
    assert "close" in response.json()["detail"]


def test_sensitivity_lab_response_contains_results_and_summary_metrics():
    response = post_csv(SAMPLE_CSV)

    assert response.status_code == 200
    body = response.json()
    assert "results" in body
    assert "summary_metrics" in body
    assert isinstance(body["results"], list)


def test_sensitivity_lab_parameter_combination_count_is_correct():
    response = post_csv(
        SAMPLE_CSV,
        momentum_windows="1,2,3",
        group_counts="2,3",
        transaction_costs="0,0.001,0.003",
    )

    assert response.status_code == 200
    assert len(response.json()["results"]) == 18


def test_sensitivity_lab_stability_score_is_between_0_and_100():
    response = post_csv(SAMPLE_CSV)

    assert response.status_code == 200
    score = response.json()["summary_metrics"]["stability_score"]
    assert 0 <= score <= 100


def test_sensitivity_lab_parameter_overfitting_risk_exists():
    response = post_csv(SAMPLE_CSV)

    assert response.status_code == 200
    risks = response.json()["risks"]
    assert any("参数过拟合" in risk["title"] for risk in risks)


def test_sensitivity_lab_small_sample_does_not_crash():
    csv_text = """date,symbol,close
2024-01-01,AAA,10.0
2024-01-02,AAA,10.2
2024-01-01,BBB,20.0
2024-01-02,BBB,20.1
"""
    response = post_csv(csv_text, momentum_windows="1,2", group_counts="3,5", transaction_costs="0,0.001")

    assert response.status_code == 200
    body = response.json()
    assert len(body["results"]) == 8
    assert all(result["valid_dates"] == 0 for result in body["results"])
