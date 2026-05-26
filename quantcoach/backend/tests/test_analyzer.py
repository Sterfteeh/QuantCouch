import pytest

from app.schemas import AnalyzeRequest
from app.services.analyzer import analyze_problem, detect_task_type


@pytest.mark.parametrize(
    ("prompt", "expected_task_type"),
    [
        ("请设计一个因子，计算 IC 和 Rank IC，再做分组回测。", "factor_research"),
        ("用均线做择时，出现买入卖出信号后进行回测。", "timing_backtest"),
        ("使用 LightGBM 和特征工程预测收益。", "ml_prediction"),
        ("使用 LightGBM 预测收益并做回测验证。", "ml_prediction"),
        ("做一个配对交易，基于价差 z-score 和协整关系。", "pair_trading"),
        ("做一个配对交易并回测价差 z-score。", "pair_trading"),
        ("如何从零拆解一个量化研究题？", "general_quant_training"),
    ],
)
def test_detect_task_type_by_keywords(prompt: str, expected_task_type: str) -> None:
    assert detect_task_type(prompt) == expected_task_type


@pytest.mark.parametrize(
    "prompt",
    [
        "请设计一个因子，计算 IC。",
        "用均线做买入卖出回测。",
        "使用机器学习预测收益。",
        "基于配对和价差做 z-score 策略。",
        "我想练一道量化面试题。",
    ],
)
def test_analyze_problem_response_is_training_oriented(prompt: str) -> None:
    result = analyze_problem(AnalyzeRequest(user_input=prompt))

    assert result.problem_card.title
    assert result.knowledge_points
    assert result.learning_steps
    assert result.parameters
    assert result.risks
    assert result.mindmap.nodes[0].id == "root"
    assert result.interview_questions
    assert result.study_summary.what_user_should_learn
