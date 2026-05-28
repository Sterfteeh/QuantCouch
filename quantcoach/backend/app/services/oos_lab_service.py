from __future__ import annotations

from typing import Any

import pandas as pd

from app.services.backtest_lab_service import (
    build_backtest_data_profile,
    prepare_backtest_price_frame,
    run_quantile_backtest,
)


def _parse_momentum_windows(raw_value: str) -> list[int]:
    values: list[int] = []
    for item in raw_value.split(","):
        stripped = item.strip()
        if not stripped:
            continue
        try:
            value = int(stripped)
        except ValueError as exc:
            raise ValueError("momentum_windows must be a comma-separated list of integers.") from exc
        if value < 1:
            raise ValueError("momentum_windows values must be at least 1.")
        values.append(value)

    if not values:
        raise ValueError("momentum_windows must include at least one value.")

    return values


def _date_string(value: Any) -> str:
    if pd.isna(value):
        return ""
    if isinstance(value, pd.Timestamp):
        return value.strftime("%Y-%m-%d")
    return str(value)


def _safe_float(value: Any, digits: int = 6) -> float | None:
    if value is None or pd.isna(value):
        return None
    return round(float(value), digits)


def _validate_oos_inputs(
    train_ratio: float,
    group_count: int,
    transaction_cost: float,
    forward_horizon: int,
) -> None:
    if train_ratio <= 0 or train_ratio >= 1:
        raise ValueError("train_ratio must be between 0 and 1.")
    if group_count < 2:
        raise ValueError("group_count must be at least 2.")
    if transaction_cost < 0:
        raise ValueError("transaction_cost must be non-negative.")
    if forward_horizon < 1:
        raise ValueError("forward_horizon must be at least 1.")


def _split_by_date(price_frame: pd.DataFrame, train_ratio: float) -> tuple[pd.DataFrame, pd.DataFrame, dict[str, Any]]:
    unique_dates = sorted(price_frame["date"].dropna().unique())
    if len(unique_dates) < 4:
        raise ValueError("CSV must contain at least 4 unique dates for out-of-sample validation.")

    split_index = int(len(unique_dates) * train_ratio)
    split_index = max(1, min(len(unique_dates) - 1, split_index))
    train_dates = unique_dates[:split_index]
    test_dates = unique_dates[split_index:]

    train_frame = price_frame[price_frame["date"].isin(train_dates)].copy()
    test_frame = price_frame[price_frame["date"].isin(test_dates)].copy()

    return (
        train_frame,
        test_frame,
        {
            "train_start": _date_string(train_dates[0]),
            "train_end": _date_string(train_dates[-1]),
            "test_start": _date_string(test_dates[0]),
            "test_end": _date_string(test_dates[-1]),
        },
    )


def _run_window_result(
    price_frame: pd.DataFrame,
    momentum_window: int,
    forward_horizon: int,
    group_count: int,
    transaction_cost: float,
) -> dict[str, Any]:
    calculation = run_quantile_backtest(
        price_frame=price_frame,
        momentum_window=momentum_window,
        forward_horizon=forward_horizon,
        group_count=group_count,
        transaction_cost=transaction_cost,
    )
    spread_metrics = calculation["spread_metrics"]
    return {
        "momentum_window": momentum_window,
        "top_bottom_spread": spread_metrics["top_bottom_spread"],
        "cost_adjusted_spread": spread_metrics["cost_adjusted_spread"],
        "is_monotonic": spread_metrics["is_monotonic"],
        "valid_dates": calculation["valid_dates"],
    }


def _select_best_train_result(train_results: list[dict[str, Any]], fallback_window: int) -> dict[str, Any]:
    valid_results = [
        result for result in train_results if result["cost_adjusted_spread"] is not None and result["valid_dates"] > 0
    ]
    if valid_results:
        return max(valid_results, key=lambda result: float(result["cost_adjusted_spread"]))

    return {
        "momentum_window": fallback_window,
        "top_bottom_spread": None,
        "cost_adjusted_spread": None,
        "is_monotonic": False,
        "valid_dates": 0,
    }


def _build_generalization(train_result: dict[str, Any], test_result: dict[str, Any]) -> dict[str, Any]:
    train_spread = train_result.get("cost_adjusted_spread")
    test_spread = test_result.get("cost_adjusted_spread")
    degradation = None
    degradation_ratio = None

    if train_spread is not None and test_spread is not None:
        degradation = _safe_float(float(train_spread) - float(test_spread))
        if abs(float(train_spread)) > 1e-12 and degradation is not None:
            degradation_ratio = _safe_float(float(degradation) / abs(float(train_spread)))

    passed_oos = bool(test_spread is not None and float(test_spread) > 0 and test_result.get("is_monotonic") is True)
    overfitting_risk = "high"
    if train_spread is not None and test_spread is not None:
        if float(train_spread) > 0 and float(test_spread) <= 0:
            overfitting_risk = "high"
        elif degradation_ratio is not None and degradation_ratio > 1:
            overfitting_risk = "high"
        elif float(test_spread) > 0 and degradation_ratio is not None and degradation_ratio > 0.5:
            overfitting_risk = "medium"
        elif float(test_spread) > 0:
            overfitting_risk = "low"

    return {
        "train_cost_adjusted_spread": train_spread,
        "test_cost_adjusted_spread": test_spread,
        "degradation": degradation,
        "degradation_ratio": degradation_ratio,
        "passed_oos": passed_oos,
        "overfitting_risk": overfitting_risk,
    }


def _build_explanations() -> list[dict[str, str]]:
    return [
        {
            "title": "什么是样本外验证",
            "content": "样本外验证先在训练期选择参数，再把同一参数放到测试期检查，避免只展示历史样本里最好看的组合。",
        },
        {
            "title": "为什么不能在测试集上调参",
            "content": "测试集应该模拟未来未知数据；如果反复用测试集挑参数，就会把测试集也变成训练集，导致过拟合。",
        },
        {
            "title": "样本外退化是什么意思",
            "content": "如果训练期 cost-adjusted spread 明显高于测试期，说明参数可能依赖训练样本特征，稳健性不足。",
        },
        {
            "title": "passed_oos 不等于可以实盘",
            "content": "即使样本外通过，也仍需要更长样本、滚动窗口、真实滑点、流动性约束和风控检查。",
        },
    ]


def _build_risks() -> list[dict[str, str]]:
    return [
        {
            "level": "WARNING",
            "title": "样本外退化风险",
            "description": "训练期表现好但测试期下降，可能说明参数对历史样本过拟合。",
        },
        {
            "level": "WARNING",
            "title": "参数过拟合风险",
            "description": "如果只根据训练期最高收益挑选窗口，可能选择到偶然适合历史样本的参数。",
        },
        {
            "level": "WARNING",
            "title": "小样本不稳定",
            "description": "日期或资产数量较少时，train/test spread 可能被少数点位主导。",
        },
        {
            "level": "WARNING",
            "title": "不是真实交易回测",
            "description": "该实验只做样本外分组验证，不包含真实调仓、持仓权重、滑点、停牌和流动性约束。",
        },
        {
            "level": "INFO",
            "title": "不提供投资建议",
            "description": "实验结果仅用于学习和面试训练，不代表任何实盘买卖建议。",
        },
    ]


def analyze_oos_lab_csv(
    csv_bytes: bytes,
    train_ratio: float = 0.6,
    momentum_windows: str = "1,2,3",
    group_count: int = 3,
    transaction_cost: float = 0.001,
    forward_horizon: int = 1,
) -> dict[str, Any]:
    _validate_oos_inputs(train_ratio, group_count, transaction_cost, forward_horizon)
    parsed_windows = _parse_momentum_windows(momentum_windows)
    price_frame = prepare_backtest_price_frame(csv_bytes)
    train_frame, test_frame, split_profile = _split_by_date(price_frame, train_ratio)

    train_results = [
        _run_window_result(
            price_frame=train_frame,
            momentum_window=window,
            forward_horizon=forward_horizon,
            group_count=group_count,
            transaction_cost=transaction_cost,
        )
        for window in parsed_windows
    ]
    selected_train_result = _select_best_train_result(train_results, parsed_windows[0])
    selected_window = int(selected_train_result["momentum_window"])
    test_result = _run_window_result(
        price_frame=test_frame,
        momentum_window=selected_window,
        forward_horizon=forward_horizon,
        group_count=group_count,
        transaction_cost=transaction_cost,
    )

    base_profile = build_backtest_data_profile(price_frame)
    data_profile = {
        "rows": base_profile["rows"],
        "columns": base_profile["columns"],
        "start_date": base_profile["start_date"],
        "end_date": base_profile["end_date"],
        "asset_count": base_profile["asset_count"],
        **split_profile,
    }

    return {
        "experiment": {
            "task_type": "oos_lab",
            "train_ratio": train_ratio,
            "momentum_windows": parsed_windows,
            "group_count": group_count,
            "transaction_cost": transaction_cost,
            "forward_horizon": forward_horizon,
            "summary": "A minimal out-of-sample validation demo that selects a momentum window on train data and evaluates it on test data.",
        },
        "data_profile": data_profile,
        "train_results": train_results,
        "selected_parameter": {
            "momentum_window": selected_window,
            "selection_metric": "train_cost_adjusted_spread",
            "reason": "Selected by highest train cost-adjusted spread"
            if selected_train_result["cost_adjusted_spread"] is not None
            else "No valid train spread was available; selected the first configured window for diagnostic evaluation",
        },
        "test_result": test_result,
        "generalization": _build_generalization(selected_train_result, test_result),
        "explanations": _build_explanations(),
        "risks": _build_risks(),
        "next_steps": [
            "尝试滚动窗口验证",
            "扩大样本区间",
            "减少参数搜索范围",
            "检查交易成本敏感性",
        ],
    }
