from io import BytesIO

from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


SAMPLE_CSV = """date,symbol,close,volume
2024-01-01,AAA,10.0,100000
2024-01-02,AAA,10.2,120000
2024-01-03,AAA,10.1,110000
2024-01-04,AAA,10.4,130000
2024-01-01,BBB,20.0,90000
2024-01-02,BBB,20.3,95000
2024-01-03,BBB,20.1,97000
2024-01-04,BBB,20.5,99000
2024-01-01,CCC,15.0,80000
2024-01-02,CCC,14.8,85000
2024-01-03,CCC,15.2,87000
2024-01-04,CCC,15.4,88000
"""


def post_csv(csv_text: str):
    return client.post(
        "/api/factor-lab/analyze",
        files={"file": ("sample.csv", BytesIO(csv_text.encode("utf-8")), "text/csv")},
        data={
            "factor_name": "momentum_1d",
            "momentum_window": "1",
            "forward_horizon": "1",
        },
    )


def test_factor_lab_sample_csv_returns_200():
    response = post_csv(SAMPLE_CSV)

    assert response.status_code == 200
    body = response.json()
    assert body["experiment"]["task_type"] == "factor_lab"
    assert body["data_profile"]["asset_count"] == 3
    assert body["metrics"]["sample_rows_after_calculation"] > 0


def test_factor_lab_missing_date_returns_400():
    response = post_csv("symbol,close\nAAA,10\n")

    assert response.status_code == 400
    assert "date" in response.json()["detail"]


def test_factor_lab_missing_symbol_returns_400():
    response = post_csv("date,close\n2024-01-01,10\n")

    assert response.status_code == 400
    assert "symbol" in response.json()["detail"]


def test_factor_lab_missing_close_returns_400():
    response = post_csv("date,symbol\n2024-01-01,AAA\n")

    assert response.status_code == 400
    assert "close" in response.json()["detail"]


def test_factor_lab_response_contains_metrics_ic_series_and_risks():
    response = post_csv(SAMPLE_CSV)

    assert response.status_code == 200
    body = response.json()
    assert "metrics" in body
    assert "ic_series" in body
    assert "risks" in body
    assert isinstance(body["ic_series"], list)
    assert isinstance(body["risks"], list)


def test_factor_lab_small_sample_does_not_crash():
    csv_text = """date,symbol,close
2024-01-01,AAA,10.0
2024-01-02,AAA,10.2
"""
    response = post_csv(csv_text)

    assert response.status_code == 200
    body = response.json()
    assert body["metrics"]["ic_valid_dates"] == 0
    assert body["metrics"]["ic_mean"] is None
    assert body["metrics"]["rank_ic_mean"] is None


def test_factor_lab_future_return_risk_exists():
    response = post_csv(SAMPLE_CSV)

    assert response.status_code == 200
    risks = response.json()["risks"]
    assert any("future_return" in risk["title"] for risk in risks)
