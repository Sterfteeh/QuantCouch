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


def post_csv(csv_text: str, group_count: str = "3"):
    return client.post(
        "/api/backtest-lab/analyze",
        files={"file": ("sample.csv", BytesIO(csv_text.encode("utf-8")), "text/csv")},
        data={
            "factor_name": "momentum_1d",
            "momentum_window": "1",
            "forward_horizon": "1",
            "group_count": group_count,
            "transaction_cost": "0.001",
        },
    )


def test_backtest_lab_sample_csv_returns_200():
    response = post_csv(SAMPLE_CSV)

    assert response.status_code == 200
    body = response.json()
    assert body["experiment"]["task_type"] == "backtest_lab"
    assert body["data_profile"]["asset_count"] == 5
    assert len(body["group_returns"]) == 3


def test_backtest_lab_missing_date_returns_400():
    response = post_csv("symbol,close\nAAA,10\n")

    assert response.status_code == 400
    assert "date" in response.json()["detail"]


def test_backtest_lab_missing_symbol_returns_400():
    response = post_csv("date,close\n2024-01-01,10\n")

    assert response.status_code == 400
    assert "symbol" in response.json()["detail"]


def test_backtest_lab_missing_close_returns_400():
    response = post_csv("date,symbol\n2024-01-01,AAA\n")

    assert response.status_code == 400
    assert "close" in response.json()["detail"]


def test_backtest_lab_response_contains_group_returns_spread_and_risks():
    response = post_csv(SAMPLE_CSV)

    assert response.status_code == 200
    body = response.json()
    assert "group_returns" in body
    assert "spread_metrics" in body
    assert "risks" in body
    assert isinstance(body["group_returns"], list)
    assert isinstance(body["risks"], list)


def test_backtest_lab_large_group_count_does_not_crash():
    csv_text = """date,symbol,close
2024-01-01,AAA,10.0
2024-01-02,AAA,10.2
2024-01-03,AAA,10.4
2024-01-01,BBB,20.0
2024-01-02,BBB,20.1
2024-01-03,BBB,20.3
"""
    response = post_csv(csv_text, group_count="5")

    assert response.status_code == 200
    body = response.json()
    assert body["daily_group_returns"] == []
    assert body["spread_metrics"]["top_bottom_spread"] is None


def test_backtest_lab_future_return_risk_exists():
    response = post_csv(SAMPLE_CSV)

    assert response.status_code == 200
    risks = response.json()["risks"]
    assert any("future_return" in risk["title"] for risk in risks)


def test_backtest_lab_cost_adjusted_spread_exists():
    response = post_csv(SAMPLE_CSV)

    assert response.status_code == 200
    assert "cost_adjusted_spread" in response.json()["spread_metrics"]
