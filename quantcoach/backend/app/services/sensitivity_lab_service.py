from __future__ import annotations

from typing import Any

from app.services.backtest_lab_service import (
    build_backtest_data_profile,
    prepare_backtest_price_frame,
    run_quantile_backtest,
)


def _parse_int_list(raw_value: str, field_name: str, minimum: int) -> list[int]:
    values: list[int] = []
    for item in raw_value.split(","):
        cleaned = item.strip()
        if not cleaned:
            continue
        try:
            value = int(cleaned)
        except ValueError as exc:
            raise ValueError(f"{field_name} must be a comma-separated list of integers.") from exc
        if value < minimum:
            raise ValueError(f"{field_name} values must be at least {minimum}.")
        if value not in values:
            values.append(value)

    if not values:
        raise ValueError(f"{field_name} must contain at least one value.")
    return values


def _parse_float_list(raw_value: str, field_name: str, minimum: float) -> list[float]:
    values: list[float] = []
    for item in raw_value.split(","):
        cleaned = item.strip()
        if not cleaned:
            continue
        try:
            value = float(cleaned)
        except ValueError as exc:
            raise ValueError(f"{field_name} must be a comma-separated list of numbers.") from exc
        if value < minimum:
            raise ValueError(f"{field_name} values must be at least {minimum}.")
        rounded_value = round(value, 6)
        if rounded_value not in values:
            values.append(rounded_value)

    if not values:
        raise ValueError(f"{field_name} must contain at least one value.")
    return values


def _valid_metric_results(results: list[dict[str, Any]]) -> list[dict[str, Any]]:
    return [result for result in results if result["cost_adjusted_spread"] is not None]


def _calculate_positive_ratio(valid_results: list[dict[str, Any]]) -> float:
    if not valid_results:
        return 0.0
    positive_count = sum(1 for result in valid_results if float(result["cost_adjusted_spread"]) > 0)
    return round(positive_count / len(valid_results), 4)


def _calculate_monotonic_ratio(results: list[dict[str, Any]]) -> float:
    if not results:
        return 0.0
    monotonic_count = sum(1 for result in results if result["is_monotonic"])
    return round(monotonic_count / len(results), 4)


def _is_cost_sensitive(results: list[dict[str, Any]]) -> bool:
    grouped_results: dict[tuple[int, int], list[dict[str, Any]]] = {}
    for result in _valid_metric_results(results):
        key = (result["momentum_window"], result["group_count"])
        grouped_results.setdefault(key, []).append(result)

    for group_results in grouped_results.values():
        zero_cost_values = [
            float(result["cost_adjusted_spread"])
            for result in group_results
            if abs(float(result["transaction_cost"])) < 1e-12
        ]
        max_cost = max(float(result["transaction_cost"]) for result in group_results)
        max_cost_values = [
            float(result["cost_adjusted_spread"])
            for result in group_results
            if abs(float(result["transaction_cost"]) - max_cost) < 1e-12
        ]
        if zero_cost_values and max_cost_values and max(zero_cost_values) - min(max_cost_values) > 0.002:
            return True
    return False


def _calculate_stability_score(
    results: list[dict[str, Any]],
    positive_ratio: float,
    monotonic_ratio: float,
    cost_sensitive: bool,
) -> int:
    score = 100
    if positive_ratio < 0.5:
        score -= 30
    if monotonic_ratio < 0.5:
        score -= 25
    if cost_sensitive:
        score -= 20

    zero_valid_dates = sum(1 for result in results if result["valid_dates"] == 0)
    if results and zero_valid_dates > len(results) / 2:
        score -= 25

    return max(0, min(100, score))


def _build_summary_metrics(results: list[dict[str, Any]]) -> dict[str, Any]:
    valid_results = _valid_metric_results(results)
    positive_ratio = _calculate_positive_ratio(valid_results)
    monotonic_ratio = _calculate_monotonic_ratio(results)
    cost_sensitive = _is_cost_sensitive(results)

    return {
        "best_by_cost_adjusted_spread": max(valid_results, key=lambda result: result["cost_adjusted_spread"]) if valid_results else None,
        "worst_by_cost_adjusted_spread": min(valid_results, key=lambda result: result["cost_adjusted_spread"]) if valid_results else None,
        "positive_ratio": positive_ratio,
        "monotonic_ratio": monotonic_ratio,
        "cost_sensitive": cost_sensitive,
        "stability_score": _calculate_stability_score(results, positive_ratio, monotonic_ratio, cost_sensitive),
    }


def _build_explanations() -> list[dict[str, str]]:
    return [
        {
            "title": "什么是参数敏感性",
            "content": "参数敏感性分析会扫描不同窗口、分组数和交易成本，观察结果是否只在某一个组合下好看。",
        },
        {
            "title": "为什么要看 Stability Score",
            "content": "Stability Score 汇总正收益比例、分组单调性、成本敏感性和可计算样本覆盖，用来提示策略是否稳健。",
        },
        {
            "title": "交易成本敏感性意味着什么",
            "content": "如果交易成本稍微提高就显著压低 cost_adjusted_spread，说明策略可能依赖过于理想化的成本假设。",
        },
        {
            "title": "参数过拟合的面试表达",
            "content": "如果只有少数参数组合有效，应主动说明需要样本外验证、滚动窗口和更长历史区间，而不是只展示最佳参数。",
        },
    ]


def _build_risks() -> list[dict[str, str]]:
    return [
        {
            "level": "WARNING",
            "title": "参数过拟合风险",
            "description": "如果只有某一个参数组合表现好，可能说明策略不稳健，需要样本外验证。",
        },
        {
            "level": "WARNING",
            "title": "交易成本敏感风险",
            "description": "如果成本提高后 cost_adjusted_spread 快速转负，回测结果可能过度依赖低成本假设。",
        },
        {
            "level": "WARNING",
            "title": "小样本敏感性不稳定",
            "description": "样本日期或资产数不足时，参数扫描结果容易被个别日期主导。",
        },
        {
            "level": "INFO",
            "title": "未包含样本外验证",
            "description": "本实验只做同一份样本内参数扫描，还不能证明策略未来有效。",
        },
    ]


def analyze_sensitivity_lab_csv(
    csv_bytes: bytes,
    momentum_windows: str = "1,2,3",
    group_counts: str = "2,3,5",
    transaction_costs: str = "0,0.001,0.003",
    forward_horizon: int = 1,
) -> dict[str, Any]:
    if forward_horizon < 1:
        raise ValueError("forward_horizon must be at least 1")

    parsed_momentum_windows = _parse_int_list(momentum_windows, "momentum_windows", 1)
    parsed_group_counts = _parse_int_list(group_counts, "group_counts", 2)
    parsed_transaction_costs = _parse_float_list(transaction_costs, "transaction_costs", 0.0)

    price_frame = prepare_backtest_price_frame(csv_bytes)
    results: list[dict[str, Any]] = []

    for momentum_window in parsed_momentum_windows:
        for group_count in parsed_group_counts:
            for transaction_cost in parsed_transaction_costs:
                calculation = run_quantile_backtest(
                    price_frame=price_frame,
                    momentum_window=momentum_window,
                    forward_horizon=forward_horizon,
                    group_count=group_count,
                    transaction_cost=transaction_cost,
                )
                spread_metrics = calculation["spread_metrics"]
                results.append(
                    {
                        "momentum_window": momentum_window,
                        "group_count": group_count,
                        "transaction_cost": transaction_cost,
                        "top_bottom_spread": spread_metrics["top_bottom_spread"],
                        "cost_adjusted_spread": spread_metrics["cost_adjusted_spread"],
                        "is_monotonic": spread_metrics["is_monotonic"],
                        "valid_dates": calculation["valid_dates"],
                        "valid_rows": calculation["valid_rows"],
                    }
                )

    return {
        "experiment": {
            "task_type": "sensitivity_lab",
            "factor_name": "momentum",
            "momentum_windows": parsed_momentum_windows,
            "group_counts": parsed_group_counts,
            "transaction_costs": parsed_transaction_costs,
            "forward_horizon": forward_horizon,
            "summary": "A parameter sensitivity scan for momentum-window, quantile-count, and transaction-cost assumptions.",
        },
        "data_profile": build_backtest_data_profile(price_frame),
        "results": results,
        "summary_metrics": _build_summary_metrics(results),
        "explanations": _build_explanations(),
        "risks": _build_risks(),
        "next_steps": [
            "尝试更长样本区间",
            "做样本外验证",
            "加入真实交易成本和滑点",
        ],
    }
