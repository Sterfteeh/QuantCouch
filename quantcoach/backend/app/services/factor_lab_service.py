from __future__ import annotations

from io import BytesIO
from math import isnan
from typing import Any

import pandas as pd
from fastapi import HTTPException


REQUIRED_COLUMNS = ("date", "symbol", "close")


def _normalize_columns(frame: pd.DataFrame) -> pd.DataFrame:
    normalized = frame.copy()
    normalized.columns = [str(column).strip().lower() for column in normalized.columns]
    return normalized


def _validate_columns(frame: pd.DataFrame) -> None:
    missing = [column for column in REQUIRED_COLUMNS if column not in frame.columns]
    if missing:
        missing_text = ", ".join(missing)
        raise HTTPException(
            status_code=400,
            detail=f"Missing required column(s): {missing_text}. Factor Lab requires date, symbol, and close.",
        )


def _safe_float(value: Any) -> float | None:
    if value is None:
        return None
    try:
        numeric = float(value)
    except (TypeError, ValueError):
        return None
    if isnan(numeric):
        return None
    return round(numeric, 6)


def _date_string(value: Any) -> str:
    return pd.Timestamp(value).strftime("%Y-%m-%d")


def _corr_or_none(frame: pd.DataFrame, left: str, right: str) -> float | None:
    if len(frame) < 2:
        return None
    correlation = frame[left].corr(frame[right])
    return _safe_float(correlation)


def _build_ic_series(calculated: pd.DataFrame) -> list[dict[str, Any]]:
    points: list[dict[str, Any]] = []
    valid = calculated.dropna(subset=["factor", "future_return"])

    for date_value, date_frame in valid.groupby("date", sort=True):
        if len(date_frame) < 2:
            continue

        ic = _corr_or_none(date_frame, "factor", "future_return")
        rank_frame = date_frame.assign(
            factor_rank=date_frame["factor"].rank(method="average"),
            future_return_rank=date_frame["future_return"].rank(method="average"),
        )
        rank_ic = _corr_or_none(rank_frame, "factor_rank", "future_return_rank")

        if ic is None and rank_ic is None:
            continue

        points.append(
            {
                "date": _date_string(date_value),
                "ic": ic,
                "rank_ic": rank_ic,
            }
        )

    return points


def _mean_or_none(values: list[float | None]) -> float | None:
    valid_values = [value for value in values if value is not None]
    if not valid_values:
        return None
    return round(sum(valid_values) / len(valid_values), 6)


def _build_preview_rows(calculated: pd.DataFrame) -> list[dict[str, Any]]:
    preview = calculated.dropna(subset=["factor", "future_return"]).head(10)
    rows: list[dict[str, Any]] = []

    for _, row in preview.iterrows():
        rows.append(
            {
                "date": _date_string(row["date"]),
                "symbol": str(row["symbol"]),
                "close": _safe_float(row["close"]),
                "factor": _safe_float(row["factor"]),
                "future_return": _safe_float(row["future_return"]),
            }
        )

    return rows


def analyze_factor_lab_csv(
    csv_bytes: bytes,
    factor_name: str = "momentum_1d",
    momentum_window: int = 1,
    forward_horizon: int = 1,
) -> dict[str, Any]:
    if momentum_window < 1:
        raise HTTPException(status_code=400, detail="momentum_window must be at least 1.")
    if forward_horizon < 1:
        raise HTTPException(status_code=400, detail="forward_horizon must be at least 1.")

    try:
        raw_frame = pd.read_csv(BytesIO(csv_bytes))
    except Exception as exc:  # pragma: no cover - pandas exception shape is version-specific
        raise HTTPException(status_code=400, detail=f"Unable to read CSV: {exc}") from exc

    frame = _normalize_columns(raw_frame)
    _validate_columns(frame)

    frame = frame.copy()
    frame["date"] = pd.to_datetime(frame["date"], errors="coerce")
    frame["close"] = pd.to_numeric(frame["close"], errors="coerce")
    frame["symbol"] = frame["symbol"].astype(str)
    frame = frame.dropna(subset=["date", "symbol", "close"]).sort_values(["symbol", "date"])

    if frame.empty:
        raise HTTPException(
            status_code=400,
            detail="No valid rows after parsing date, symbol, and close columns.",
        )

    grouped = frame.groupby("symbol", group_keys=False)
    frame["return_1d"] = grouped["close"].pct_change(periods=momentum_window)
    frame["factor"] = frame["return_1d"]
    frame["future_return"] = grouped["close"].shift(-forward_horizon) / frame["close"] - 1

    ic_series = _build_ic_series(frame)
    valid_calculation_rows = int(frame.dropna(subset=["factor", "future_return"]).shape[0])

    start_date = frame["date"].min()
    end_date = frame["date"].max()

    return {
        "experiment": {
            "factor_name": factor_name,
            "momentum_window": momentum_window,
            "forward_horizon": forward_horizon,
            "task_type": "factor_lab",
            "summary": (
                "A minimal factor evaluation demo that computes a momentum factor, "
                "future returns for evaluation, and cross-sectional IC / Rank IC. "
                "This is not a trading backtest."
            ),
        },
        "data_profile": {
            "rows": int(frame.shape[0]),
            "columns": list(frame.columns),
            "date_column": "date",
            "symbol_column": "symbol",
            "price_column": "close",
            "start_date": _date_string(start_date),
            "end_date": _date_string(end_date),
            "asset_count": int(frame["symbol"].nunique()),
        },
        "metrics": {
            "ic_mean": _mean_or_none([point["ic"] for point in ic_series]),
            "rank_ic_mean": _mean_or_none([point["rank_ic"] for point in ic_series]),
            "ic_valid_dates": len(ic_series),
            "sample_rows_after_calculation": valid_calculation_rows,
        },
        "ic_series": ic_series,
        "preview_rows": _build_preview_rows(frame),
        "explanations": [
            {
                "title": "IC 是什么",
                "content": "IC measures the cross-sectional correlation between today's factor values and future returns on each valid date.",
            },
            {
                "title": "Rank IC 是什么",
                "content": "Rank IC computes the same relationship after ranking factor values and future returns, making it less sensitive to extreme values.",
            },
            {
                "title": "future_return 的边界",
                "content": "future_return is generated only for evaluation. It must not be used as a trading signal or model feature.",
            },
        ],
        "risks": [
            {
                "level": "WARNING",
                "title": "future_return 只能用于评价",
                "description": "未来收益不能作为建仓信号，否则构成未来函数。",
            },
            {
                "level": "INFO",
                "title": "这不是完整回测",
                "description": "当前只计算 IC / Rank IC，没有交易成本、调仓、分组收益或资金曲线。",
            },
            {
                "level": "WARNING",
                "title": "小样本结果不稳定",
                "description": "样本日期或资产数量过少时，IC 均值可能高度不稳定，不能代表实盘效果。",
            },
        ],
        "next_steps": [
            "尝试更长窗口 momentum_5d",
            "加入交易成本和分组回测",
            "做样本外验证",
        ],
    }
