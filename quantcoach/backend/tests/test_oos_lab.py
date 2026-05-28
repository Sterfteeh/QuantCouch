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
2024-01-07,AAA,10.9,130000
2024-01-08,AAA,10.8,126000
2024-01-09,AAA,11.0,132000
2024-01-10,AAA,11.2,135000
2024-01-01,BBB,20.0,90000
2024-01-02,BBB,20.3,95000
2024-01-03,BBB,20.1,97000
2024-01-04,BBB,20.5,99000
2024-01-05,BBB,20.7,100000
2024-01-06,BBB,20.6,98000
2024-01-07,BBB,20.9,101000
2024-01-08,BBB,21.0,103000
2024-01-09,BBB,20.8,99000
2024-01-10,BBB,21.1,105000
2024-01-01,CCC,15.0,80000
2024-01-02,CCC,14.8,85000
2024-01-03,CCC,15.2,87000
2024-01-04,CCC,15.4,88000
2024-01-05,CCC,15.3,90000
2024-01-06,CCC,15.6,93000
2024-01-07,CCC,15.8,94000
2024-01-08,CCC,15.7,92000
2024-01-09,CCC,16.0,95000
2024-01-10,CCC,16.1,97000
2024-01-01,DDD,8.0,70000
2024-01-02,DDD,8.1,72000
2024-01-03,DDD,8.3,75000
2024-01-04,DDD,8.2,73000
2024-01-05,DDD,8.4,76000
2024-01-06,DDD,8.6,79000
2024-01-07,DDD,8.7,80000
2024-01-08,DDD,8.8,81000
2024-01-09,DDD,8.6,79000
2024-01-10,DDD,8.9,83000
2024-01-01,EEE,30.0,60000
2024-01-02,EEE,29.8,62000
2024-01-03,EEE,30.1,64000
2024-01-04,EEE,30.4,66000
2024-01-05,EEE,30.2,65000
2024-01-06,EEE,30.5,67000
2024-01-07,EEE,30.7,69000
2024-01-08,EEE,30.6,68000
2024-01-09,EEE,30.9,70000
2024-01-10,EEE,31.0,72000
"""


def post_csv(csv_text: str, momentum_windows: str = "1,2,3"):
    return client.post(
        "/api/oos-lab/analyze",
        files={"file": ("sample.csv", BytesIO(csv_text.encode("utf-8")), "text/csv")},
        data={
            "train_ratio": "0.6",
            "momentum_windows": momentum_windows,
            "group_count": "3",
            "transaction_cost": "0.001",
            "forward_horizon": "1",
        },
    )


def test_oos_lab_sample_csv_returns_200():
    response = post_csv(SAMPLE_CSV)

    assert response.status_code == 200
    body = response.json()
    assert body["experiment"]["task_type"] == "oos_lab"
    assert body["data_profile"]["asset_count"] == 5


def test_oos_lab_missing_date_returns_400():
    response = post_csv("symbol,close\nAAA,10\n")

    assert response.status_code == 400
    assert "date" in response.json()["detail"]


def test_oos_lab_missing_symbol_returns_400():
    response = post_csv("date,close\n2024-01-01,10\n")

    assert response.status_code == 400
    assert "symbol" in response.json()["detail"]


def test_oos_lab_missing_close_returns_400():
    response = post_csv("date,symbol\n2024-01-01,AAA\n")

    assert response.status_code == 400
    assert "close" in response.json()["detail"]


def test_oos_lab_response_contains_core_sections():
    response = post_csv(SAMPLE_CSV)

    assert response.status_code == 200
    body = response.json()
    assert "train_results" in body
    assert "selected_parameter" in body
    assert "test_result" in body
    assert "generalization" in body


def test_oos_lab_passed_oos_field_exists():
    response = post_csv(SAMPLE_CSV)

    assert response.status_code == 200
    assert "passed_oos" in response.json()["generalization"]


def test_oos_lab_overfitting_risk_is_valid_bucket():
    response = post_csv(SAMPLE_CSV)

    assert response.status_code == 200
    assert response.json()["generalization"]["overfitting_risk"] in {"low", "medium", "high"}


def test_oos_lab_too_few_dates_returns_400_without_crashing():
    small_csv = """date,symbol,close
2024-01-01,AAA,10
2024-01-02,AAA,11
2024-01-01,BBB,20
2024-01-02,BBB,21
"""
    response = post_csv(small_csv)

    assert response.status_code == 400
    assert "unique dates" in response.json()["detail"]


def test_oos_lab_risks_include_oos_or_overfitting_warning():
    response = post_csv(SAMPLE_CSV)

    assert response.status_code == 200
    risks = response.json()["risks"]
    assert any("样本外" in risk["title"] or "过拟合" in risk["title"] for risk in risks)
