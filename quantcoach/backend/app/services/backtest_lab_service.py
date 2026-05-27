from __future__ import annotations

from io import BytesIO
from typing import Any

import pandas as pd


REQUIRED_COLUMNS = ("date", "symbol", "close")


def _normalize_columns(df: pd.DataFrame) -> pd.DataFrame:
    return df.rename(columns={column: str(column).strip().lower() for column in df.columns})


def _validate_columns(df: pd.DataFrame) -> None:
    missing = [column for column in REQUIRED_COLUMNS if column not in df.columns]
    if missing:
        raise ValueError(f"CSV is missing required column(s): {', '.join(missing)}")


def _date_string(value: Any) -> str:
    if pd.isna(value):
        return ""
    if isinstance(value, pd.Timestamp):
        return value.strftime("%Y-%m-%d")
    return str(value)


def _safe_float(value: Any, digits: int = 6) -> float | None:
    if pd.isna(value):
        return None
    return round(float(value), digits)


def _group_label(group_index: int, group_count: int) -> str:
    if group_index == 1:
        return "G1_low"
    if group_index == group_count:
        return f"G{group_count}_high"
    return f"G{group_index}_mid"


def _group_labels(group_count: int) -> list[str]:
    return [_group_label(index, group_count) for index in range(1, group_count + 1)]


def _assign_quantile_groups(date_frame: pd.DataFrame, group_count: int) -> pd.Series | None:
    try:
        group_codes = pd.qcut(date_frame["factor"], q=group_count, labels=False, duplicates="drop")
        if group_codes.isna().any() or group_codes.nunique(dropna=True) < group_count:
            raise ValueError("qcut collapsed because factor values are duplicated.")
    except ValueError:
        ranked_factor = date_frame["factor"].rank(method="first")
        group_codes = pd.qcut(ranked_factor, q=group_count, labels=False, duplicates="drop")
        if group_codes.isna().any() or group_codes.nunique(dropna=True) < group_count:
            return None

    return group_codes.astype(int) + 1


def _build_data_profile(df: pd.DataFrame) -> dict[str, Any]:
    valid_dates = df["date"].dropna()
    return {
        "rows": int(len(df)),
        "columns": [str(column) for column in df.columns],
        "date_column": "date",
        "symbol_column": "symbol",
        "price_column": "close",
        "start_date": _date_string(valid_dates.min()) if not valid_dates.empty else "",
        "end_date": _date_string(valid_dates.max()) if not valid_dates.empty else "",
        "asset_count": int(df["symbol"].nunique(dropna=True)),
    }


def _build_group_returns(
    assigned_rows: pd.DataFrame,
    group_count: int,
) -> list[dict[str, Any]]:
    results: list[dict[str, Any]] = []
    for label in _group_labels(group_count):
        group_frame = assigned_rows[assigned_rows["group"] == label] if not assigned_rows.empty else assigned_rows
        results.append(
            {
                "group": label,
                "mean_forward_return": _safe_float(group_frame["future_return"].mean()) if not group_frame.empty else None,
                "count": int(len(group_frame)),
            }
        )
    return results


def _is_monotonic(group_returns: list[dict[str, Any]]) -> bool:
    values = [item["mean_forward_return"] for item in group_returns]
    if any(value is None for value in values):
        return False
    return all(float(values[index]) <= float(values[index + 1]) for index in range(len(values) - 1))


def _build_spread_metrics(
    group_returns: list[dict[str, Any]],
    group_count: int,
    transaction_cost: float,
) -> dict[str, Any]:
    bottom_group = "G1_low"
    top_group = f"G{group_count}_high"
    bottom_return = next((item["mean_forward_return"] for item in group_returns if item["group"] == bottom_group), None)
    top_return = next((item["mean_forward_return"] for item in group_returns if item["group"] == top_group), None)

    top_bottom_spread = None
    cost_adjusted_spread = None
    if top_return is not None and bottom_return is not None:
        top_bottom_spread = _safe_float(float(top_return) - float(bottom_return))
        cost_adjusted_spread = _safe_float(float(top_bottom_spread) - 2 * transaction_cost) if top_bottom_spread is not None else None

    return {
        "top_group": top_group,
        "bottom_group": bottom_group,
        "top_mean_return": top_return,
        "bottom_mean_return": bottom_return,
        "top_bottom_spread": top_bottom_spread,
        "cost_adjusted_spread": cost_adjusted_spread,
        "is_monotonic": _is_monotonic(group_returns),
    }


def _build_preview_rows(assigned_rows: pd.DataFrame) -> list[dict[str, Any]]:
    preview: list[dict[str, Any]] = []
    for _, row in assigned_rows.head(10).iterrows():
        preview.append(
            {
                "date": _date_string(row["date"]),
                "symbol": str(row["symbol"]),
                "close": _safe_float(row["close"]),
                "factor": _safe_float(row["factor"]),
                "future_return": _safe_float(row["future_return"]),
                "group": str(row["group"]),
            }
        )
    return preview


def _build_explanations(transaction_cost: float) -> list[dict[str, str]]:
    return [
        {
            "title": "什么是分组回测",
            "content": "分组回测把同一天的资产按因子值从低到高分层，观察高因子组未来收益是否稳定高于低因子组。",
        },
        {
            "title": "Top-Bottom Spread 是什么",
            "content": "Top-Bottom Spread 是最高因子组平均未来收益减去最低因子组平均未来收益，用来检查因子是否有分层区分度。",
        },
        {
            "title": "交易成本如何影响结果",
            "content": f"本 demo 用双边成本近似处理，cost_adjusted_spread = top_bottom_spread - 2 * transaction_cost，当前 transaction_cost={transaction_cost:.4f}。",
        },
        {
            "title": "future_return 只能用于评价",
            "content": "future_return 是下一期收益，只能在事后评价因子效果，不能作为建仓信号，否则会形成未来函数。",
        },
    ]


def _build_risks() -> list[dict[str, str]]:
    return [
        {
            "level": "WARNING",
            "title": "分组回测不是完整交易回测",
            "description": "该实验只验证因子分层效果，不代表真实可交易策略收益。",
        },
        {
            "level": "BLOCKER",
            "title": "future_return 不能作为信号",
            "description": "未来收益只能用于评价因子表现，如果用于建仓会导致未来函数。",
        },
        {
            "level": "WARNING",
            "title": "小样本分组结果不稳定",
            "description": "资产数或日期数太少时，分组收益、单调性和 spread 都可能被少数样本主导。",
        },
        {
            "level": "WARNING",
            "title": "未考虑真实滑点、流动性和调仓约束",
            "description": "真实交易还需要考虑成交冲击、停牌、涨跌停、持仓权重和调仓频率。",
        },
    ]


def prepare_backtest_price_frame(csv_bytes: bytes) -> pd.DataFrame:
    df = pd.read_csv(BytesIO(csv_bytes))
    df = _normalize_columns(df)
    _validate_columns(df)

    df["date"] = pd.to_datetime(df["date"], errors="coerce")
    df["close"] = pd.to_numeric(df["close"], errors="coerce")
    df = df.dropna(subset=["date", "symbol", "close"]).copy()
    return df.sort_values(["symbol", "date"]).reset_index(drop=True)


def build_backtest_data_profile(df: pd.DataFrame) -> dict[str, Any]:
    return _build_data_profile(df)


def run_quantile_backtest(
    price_frame: pd.DataFrame,
    momentum_window: int = 1,
    forward_horizon: int = 1,
    group_count: int = 3,
    transaction_cost: float = 0.001,
) -> dict[str, Any]:
    if momentum_window < 1:
        raise ValueError("momentum_window must be at least 1")
    if forward_horizon < 1:
        raise ValueError("forward_horizon must be at least 1")
    if group_count < 2:
        raise ValueError("group_count must be at least 2")
    if transaction_cost < 0:
        raise ValueError("transaction_cost must be non-negative")

    df = price_frame.copy()

    grouped_close = df.groupby("symbol", group_keys=False)["close"]
    df["factor"] = grouped_close.transform(lambda series: series / series.shift(momentum_window) - 1)
    df["future_return"] = grouped_close.transform(lambda series: series.shift(-forward_horizon) / series - 1)

    valid_rows = df.dropna(subset=["factor", "future_return"]).copy()
    assigned_frames: list[pd.DataFrame] = []
    daily_group_returns: list[dict[str, Any]] = []
    labels = _group_labels(group_count)
    top_label = labels[-1]
    bottom_label = labels[0]

    for date_value, date_frame in valid_rows.groupby("date", sort=True):
        if len(date_frame) < group_count:
            continue

        group_indexes = _assign_quantile_groups(date_frame, group_count)
        if group_indexes is None:
            continue

        assigned = date_frame.copy()
        assigned["group_index"] = group_indexes.to_numpy()
        assigned["group"] = assigned["group_index"].apply(lambda value: _group_label(int(value), group_count))
        assigned_frames.append(assigned)

        daily_row: dict[str, Any] = {"date": _date_string(date_value)}
        for label in labels:
            mean_return = assigned.loc[assigned["group"] == label, "future_return"].mean()
            daily_row[label] = _safe_float(mean_return)

        top_return = daily_row.get(top_label)
        bottom_return = daily_row.get(bottom_label)
        daily_row["top_bottom"] = (
            _safe_float(float(top_return) - float(bottom_return))
            if top_return is not None and bottom_return is not None
            else None
        )
        daily_group_returns.append(daily_row)

    assigned_rows = pd.concat(assigned_frames, ignore_index=True) if assigned_frames else pd.DataFrame(columns=[*df.columns, "group_index", "group"])
    group_returns = _build_group_returns(assigned_rows, group_count)

    return {
        "data_frame": df,
        "group_returns": group_returns,
        "spread_metrics": _build_spread_metrics(group_returns, group_count, transaction_cost),
        "daily_group_returns": daily_group_returns[:20],
        "preview_rows": _build_preview_rows(assigned_rows),
        "valid_dates": len(daily_group_returns),
        "valid_rows": int(len(assigned_rows)),
    }


def analyze_backtest_lab_csv(
    csv_bytes: bytes,
    factor_name: str = "momentum_1d",
    momentum_window: int = 1,
    forward_horizon: int = 1,
    group_count: int = 3,
    transaction_cost: float = 0.001,
) -> dict[str, Any]:
    price_frame = prepare_backtest_price_frame(csv_bytes)
    calculation = run_quantile_backtest(
        price_frame=price_frame,
        momentum_window=momentum_window,
        forward_horizon=forward_horizon,
        group_count=group_count,
        transaction_cost=transaction_cost,
    )

    return {
        "experiment": {
            "task_type": "backtest_lab",
            "factor_name": factor_name,
            "momentum_window": momentum_window,
            "forward_horizon": forward_horizon,
            "group_count": group_count,
            "transaction_cost": transaction_cost,
            "summary": "A minimal quantile backtest demo that ranks assets by momentum and compares next-period group returns.",
        },
        "data_profile": _build_data_profile(calculation["data_frame"]),
        "group_returns": calculation["group_returns"],
        "spread_metrics": calculation["spread_metrics"],
        "daily_group_returns": calculation["daily_group_returns"],
        "preview_rows": calculation["preview_rows"],
        "explanations": _build_explanations(transaction_cost),
        "risks": _build_risks(),
        "next_steps": [
            "加入调仓频率和持仓权重",
            "加入真实交易成本和滑点",
            "做样本外验证",
        ],
    }
